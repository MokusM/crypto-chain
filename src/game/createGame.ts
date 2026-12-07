import { Application, Container } from 'pixi.js';
import { COMPACT_HUD, DESIGN, EDGE_MARGIN, SIDE_COLUMN_RIGHT } from '../constants/layout';
import { BIG_WIN_MODAL, FREE_SPINS_MODAL, MOBILE_MODAL_FRAME, TOTAL_WIN_MODAL } from '../constants/modals';
import { BIG_WIN, BUY_FREE_SPINS } from '../constants/paytable';
import { SCENES, sceneFor, type Box, type SceneMode, type SceneSpec } from '../constants/scenes';
import { START_GRID } from '../constants/symbols';
import { CALM_SPIN, MODAL_TIMING, NORMAL_SPIN, TURBO_SPIN } from '../constants/timing';
import type { SpinOutcome } from '../slot/evaluate';
import { freeSpinRounds } from '../slot/freeSpins';
import { createRandom } from '../slot/random';
import { spin as spinSlot } from '../slot/spin';
import { loadAssets, loadBonus, loadModals, loadScene } from './assets';
import { sound } from '../audio/Sound';
import { BonusLook } from './BonusLook';
import { money } from '../utils/format';
import { loadFonts } from './fonts';
import { FreeSpinsCounter } from './FreeSpinsCounter';
import { Modal, type ModalContent } from './Modal';
import { Reels } from './Reels';
import { BuyButton } from './Room';
import { buildBonus, buildScene, type BuiltScene } from './Scene';
import { WinCounter } from './WinCounter';

declare global {
	var __PIXI_APP__: Application | undefined;
}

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
	originX: number;
	originY: number;
	hudLeft: number;
	hudTop: number;
	hudWidth: number;
	modal: { left: number; top: number; scale: number };
	buy: Box;
	side: SideHud | null;
}

export interface SpinOptions {
	bet: number;
	turbo: boolean;
}

export interface GameEvents {
	onLayout: (layout: StageLayout) => void;
	onBuy: () => void;
	onFreeSpins: (left: number | null) => void;
	onModal: (open: boolean) => void;
}

const readSeed = () => {
	const fromUrl = Number(new URLSearchParams(location.search).get('seed'));
	return Number.isFinite(fromUrl) && fromUrl > 0 ? fromUrl : (crypto.getRandomValues(new Uint32Array(1))[0] ?? 1);
};

const winningCells = (result: SpinOutcome) => [
	...result.lines.flatMap((win) => win.cells),
	...(result.scatterWin > 0 ? result.scatters : []),
];

export async function createGame(host: HTMLElement, events: GameEvents) {
	const app = new Application();
	await app.init({
		resizeTo: host,
		background: '#0b0620',
		antialias: true,
		resolution: Math.min(window.devicePixelRatio, 2),
		autoDensity: true,
	});
	host.appendChild(app.canvas);

	if (import.meta.env.DEV) globalThis.__PIXI_APP__ = app;

	await Promise.all([loadAssets(sceneFor(app.screen.width, app.screen.height)), loadFonts()]);

	const scenery = new Container({ label: 'scenery' });
	const foreground = new Container({ label: 'foreground' });
	const buyButton = new BuyButton();
	const look = new BonusLook();
	const reels = new Reels(START_GRID, {
		onStop: (column) => sound.reelStop(column),
		onScatter: () => sound.scatter(),
	});
	const counter = new WinCounter();
	const freeSpinsCounter = new FreeSpinsCounter();
	const modalLayer = new Container<Modal>({ label: 'modals' });
	const world = new Container({ label: 'world' });
	world.addChild(scenery, reels, foreground, counter, freeSpinsCounter, look.overlay, modalLayer);
	app.stage.addChild(world);

	buyButton.on('pointertap', () => {
		sound.click();
		events.onBuy();
	});

	const scenes: Partial<Record<SceneMode, BuiltScene>> = {};
	let spec: SceneSpec | undefined;
	let modalFrame: { x: number; y: number } | null = null;

	const placeModal = (modal: Modal) => {
		const { mobile: placement } = modal.spec;
		modal.place(
			modalFrame
				? { x: modalFrame.x + placement.x, y: modalFrame.y + placement.y, scale: placement.scale }
				: { x: 0, y: 0, scale: 1 },
		);
	};

	const bonusArt: Partial<Record<SceneMode, Promise<void>>> = {};
	const bonusReady = new Set<SceneMode>();
	let inBonus = false;
	let counterMode: SceneMode | null = null;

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

	const layout = (current: SceneSpec) => {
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

		events.onLayout({
			mode: current.mode,
			scale,
			originX: x,
			originY: y,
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
		layout(next);
	};

	let queue = Promise.resolve();
	const refit = () => {
		if (spec) layout(spec);
		queue = queue.then(fit).catch((error) => {
			console.error(error);
			if (spec) layout(spec);
		});
	};

	await fit();
	app.renderer.on('resize', refit);

	if (window.matchMedia('(any-pointer: coarse)').matches) {
		const others = Object.values(SCENES).filter((scene) => scene !== spec);
		void Promise.all(others.map(loadScene)).catch((error) => console.error(error));
	}

	const buildModals = async () => {
		await loadModals();
		const built = {
			freeSpins: new Modal(FREE_SPINS_MODAL),
			totalWin: new Modal(TOTAL_WIN_MODAL),
			bigWin: new Modal(BIG_WIN_MODAL),
		};
		for (const modal of Object.values(built)) {
			placeModal(modal);
			modalLayer.addChild(modal);
		}
		return built;
	};

	type Modals = Awaited<ReturnType<typeof buildModals>>;

	const tryModals = () =>
		buildModals().catch((error) => {
			console.error(error);
			return null;
		});

	let modals: Promise<Modals | null> = tryModals();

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
		layout(current);
		return true;
	};

	void modals.then(() => (spec ? prepareBonus(spec) : undefined)).catch((error) => console.error(error));

	const seed = readSeed();
	const random = createRandom(seed);
	const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
	const timingFor = (turbo: boolean) => (calm.matches ? CALM_SPIN : turbo ? TURBO_SPIN : NORMAL_SPIN);

	const open = async (name: keyof Modals, content: ModalContent) => {
		events.onModal(true);
		let closeByKey: ((event: KeyboardEvent) => void) | null = null;
		try {
			const ready = await modals;
			if (!ready) {
				modals = tryModals();
				return;
			}
			const modal = ready[name];
			closeByKey = (event) => {
				if (event.repeat || !['Escape', 'Enter', ' '].includes(event.key)) return;
				event.preventDefault();
				modal.close();
			};
			window.addEventListener('keydown', closeByKey);
			await modal.show(content);
		} finally {
			if (closeByKey) window.removeEventListener('keydown', closeByKey);
			events.onModal(false);
		}
	};

	const present = async (result: SpinOutcome, shown: number, bet: number) => {
		const cells = winningCells(result);
		if (result.total > 0) sound.win(result.total / bet);
		if (result.total > 0 || cells.length > 0) {
			await Promise.all([counter.show(shown, shown - result.total), reels.showWins(cells)]);
		}
		if (result.total >= BIG_WIN * bet) {
			sound.bigWin();
			await open('bigWin', { value: result.total, format: money, countUp: true });
		}
		reels.dimAll(false);
	};

	const playFreeSpins = async (awarded: number, { bet, turbo }: SpinOptions) => {
		inBonus = true;
		const art = showBonusArt();
		sound.freeSpins();
		await open('freeSpins', { value: awarded, format: String, hold: MODAL_TIMING.freeSpinsHold });
		const withArt = await art;
		buyButton.show(false);
		counter.hide();
		freeSpinsCounter.set(awarded);
		if (withArt) await Promise.all([look.set(true), freeSpinsCounter.show(true)]);

		let total = 0;
		for (const step of freeSpinRounds(random, bet, awarded)) {
			const { outcome, left } = step;
			freeSpinsCounter.set(left - outcome.freeSpins);
			events.onFreeSpins(left - outcome.freeSpins);
			sound.spinStart();
			await reels.spin(outcome.columns, timingFor(turbo));
			total = step.total;
			await present(outcome, total, bet);
			if (outcome.freeSpins > 0) {
				freeSpinsCounter.set(left);
				freeSpinsCounter.pulse();
				events.onFreeSpins(left);
			}
		}

		if (total > 0) sound.bigWin();
		await open('totalWin', { value: total, format: money, countUp: total > 0 });
		events.onFreeSpins(null);
		counter.hide();
		if (withArt) await Promise.all([look.set(false), freeSpinsCounter.show(false)]);
		inBonus = false;
		buyButton.show(true);
		return total;
	};

	const spin = async (options: SpinOptions) => {
		const result = spinSlot(random, options.bet);
		counter.hide();
		sound.spinStart();
		await reels.spin(result.columns, timingFor(options.turbo));
		await present(result, result.total, options.bet);
		const bonus = result.freeSpins > 0 ? await playFreeSpins(result.freeSpins, options) : 0;
		return { win: result.total, bonus };
	};

	const buyFreeSpins = async (options: SpinOptions) => {
		counter.hide();
		const bonus = await playFreeSpins(BUY_FREE_SPINS.spins, options);
		return { win: 0, bonus };
	};

	return {
		seed,
		spin,
		buyFreeSpins,
		destroy: () => app.destroy(true, { children: true }),
	};
}
