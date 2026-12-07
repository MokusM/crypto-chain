import { COMPACT_HUD, DESIGN, EDGE_MARGIN, SIDE_COLUMN_RIGHT } from '../constants/layout';
import { MOBILE_MODAL_FRAME } from '../constants/modals';
import { SCENES, sceneFor, type Box, type SceneMode, type SceneSpec } from '../constants/scenes';
import { loadBonus, loadScene } from './assets';
import type { GameView } from './createView';
import type { Modal } from './Modal';
import { buildBonus, buildScene, type BuiltScene } from './Scene';

export interface SideHud {
	scale: number;
	width: number;
	height: number;
	left: number;
	column: number;
}

export interface StageLayout {
	mode: SceneMode;
	scale: number;
	hudLeft: number;
	hudTop: number;
	hudWidth: number;
	modal: { left: number; top: number; scale: number };
	buy: Box;
	side: SideHud | null;
}

const sideHud = (width: number, height: number, x: number, scale: number): SideHud => {
	const hudScale = Math.min(COMPACT_HUD.maxScale, height / COMPACT_HUD.fitHeight);
	const visibleRight = Math.min(DESIGN.width, (width - x) / scale);
	const columnCenter = (DESIGN.width - SIDE_COLUMN_RIGHT + visibleRight) / 2;
	const column = Math.min(x + columnCenter * scale, width - COMPACT_HUD.edge * hudScale);
	return {
		scale: hudScale,
		width: width / hudScale,
		height: height / hudScale,
		left: Math.max(0, x) / hudScale,
		column: column / hudScale,
	};
};

export async function createLayout(view: GameView, onLayout: (layout: StageLayout) => void) {
	const { app, world, scenery, foreground, buyButton, look, reels, counter, freeSpinsCounter, modalLayer } = view;
	const scenes: Partial<Record<SceneMode, BuiltScene>> = {};
	const bonusArt: Partial<Record<SceneMode, Promise<void>>> = {};
	const bonusReady = new Set<SceneMode>();
	let spec: SceneSpec | undefined;
	let modalFrame: { x: number; y: number } | null = null;
	let inBonus = false;
	let counterMode: SceneMode | null = null;

	const placeModal = (modal: Modal) => {
		const { mobile: placement } = modal.spec;
		modal.place(
			modalFrame
				? { x: modalFrame.x + placement.x, y: modalFrame.y + placement.y, scale: placement.scale }
				: { x: 0, y: 0, scale: 1 },
		);
	};

	const prepareBonus = (scene: SceneSpec) =>
		(bonusArt[scene.mode] ??= loadBonus(scene).then(
			() => {
				bonusReady.add(scene.mode);
			},
			(error) => {
				delete bonusArt[scene.mode];
				throw error;
			},
		));

	const applyBonus = (scene: SceneSpec, built: BuiltScene) => {
		if (!bonusReady.has(scene.mode)) return;
		buildBonus(scene, built);
		if (counterMode === scene.mode) return;
		freeSpinsCounter.apply(scene.counter);
		counterMode = scene.mode;
	};

	const useScene = async (next: SceneSpec) => {
		await Promise.all([loadScene(next), inBonus ? prepareBonus(next) : undefined]);
		const built = (scenes[next.mode] ??= buildScene(next));
		if (!built.backdrop.parent) {
			scenery.addChild(built.backdrop, built.bonus);
			foreground.addChild(built.front, built.bonusFront);
		}
		built.backdrop.addChildAt(buyButton, built.buyIndex);
		applyBonus(next, built);
		look.use(built);
		reels.position.set(next.reels.x, next.reels.y);
		reels.scale.set(next.reels.scale);
		counter.place(next.winCounter);
		if (next.buyButton) buyButton.place(next.buyButton);
		spec = next;
	};

	const arrange = (current: SceneSpec) => {
		const { width, height } = app.screen;
		const { design, safe } = current;
		const cover = Math.max(width / design.width, height / design.height);
		const scale = Math.min(cover, width / safe.width, height / safe.height);
		const x = (width - design.width * scale) / 2;
		const y = current.anchor === 'bottom' ? height - design.height * scale : (height - design.height * scale) / 2;
		world.scale.set(scale);
		world.position.set(x, y);

		if (!current.buyButton) {
			const visibleLeft = Math.max(0, -x / scale) + EDGE_MARGIN;
			buyButton.fit(visibleLeft, SIDE_COLUMN_RIGHT);
			freeSpinsCounter.fit(visibleLeft, SIDE_COLUMN_RIGHT);
		}

		const mobile = current.mode === 'mobile';
		const side = mobile || height >= COMPACT_HUD.below ? null : sideHud(width, height, x, scale);
		modalFrame = mobile
			? {
					x: (width / 2 - x) / scale - MOBILE_MODAL_FRAME.width / 2,
					y: (height / 2 - y) / scale - MOBILE_MODAL_FRAME.height / 2,
				}
			: null;
		for (const modal of modalLayer.children) placeModal(modal);

		onLayout({
			mode: current.mode,
			scale,
			hudLeft: Math.max(0, x),
			hudTop: y + current.hud.y * scale,
			hudWidth: Math.min(width, design.width * scale) / scale,
			modal: mobile
				? {
						left: width / 2 - (MOBILE_MODAL_FRAME.width / 2) * scale,
						top: height / 2 - (MOBILE_MODAL_FRAME.height / 2) * scale,
						scale,
					}
				: { left: x, top: y, scale },
			side,
			buy: buyButton.screenArea(),
		});
	};

	const fit = async () => {
		const next = sceneFor(app.screen.width, app.screen.height);
		if (next !== spec) await useScene(next);
		arrange(next);
	};

	let queue = Promise.resolve();
	const refit = () => {
		if (spec) arrange(spec);
		queue = queue.then(fit).catch((error) => {
			console.error(error);
			if (spec) arrange(spec);
		});
	};

	await fit();
	app.renderer.on('resize', refit);

	if (window.matchMedia('(any-pointer: coarse)').matches) {
		const others = Object.values(SCENES).filter((scene) => scene !== spec);
		void Promise.all(others.map(loadScene)).catch((error) => console.error(error));
	}

	const showBonusArt = async (): Promise<boolean> => {
		const current = spec;
		const built = current && scenes[current.mode];
		if (!current || !built) return false;
		try {
			await prepareBonus(current);
		} catch (error) {
			console.error(error);
			return false;
		}
		if (spec !== current) return showBonusArt();
		applyBonus(current, built);
		arrange(current);
		return true;
	};

	return {
		placeModal,
		preloadBonus: () => (spec ? prepareBonus(spec) : undefined),
		enterBonus: () => {
			inBonus = true;
			return showBonusArt();
		},
		leaveBonus: () => {
			inBonus = false;
		},
	};
}

export type Layout = Awaited<ReturnType<typeof createLayout>>;
