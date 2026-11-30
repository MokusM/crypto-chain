import { Application, Container } from 'pixi.js';
import { DESIGN, EDGE_MARGIN, HUD, LAYERS, SAFE_AREA, SIDE_COLUMN_RIGHT } from '../constants/layout';
import { BIG_WIN_MODAL, FREE_SPINS_MODAL, TOTAL_WIN_MODAL } from '../constants/modals';
import { BIG_WIN, BUY_FREE_SPINS } from '../constants/paytable';
import { START_GRID } from '../constants/symbols';
import { CALM_SPIN, MODAL_TIMING, NORMAL_SPIN, TURBO_SPIN } from '../constants/timing';
import type { SpinOutcome } from '../slot/evaluate';
import { freeSpin } from '../slot/freeSpins';
import { createRandom } from '../slot/random';
import { spin as spinSlot } from '../slot/spin';
import { loadAssets } from './assets';
import { BonusLook } from './BonusLook';
import { createLayer } from './createLayer';
import { money } from './format';
import { loadFonts } from './fonts';
import { FreeSpinsCounter } from './FreeSpinsCounter';
import { Modal, type ModalContent } from './Modal';
import { Reels } from './Reels';
import { Room } from './Room';
import { WinCounter } from './WinCounter';

declare global {
	var __PIXI_APP__: Application | undefined;
}

export interface StageLayout {
	scale: number;
	originX: number;
	originY: number;
	hudTop: number;
	hudWidth: number;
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
	return Number.isFinite(fromUrl) && fromUrl > 0 ? fromUrl : crypto.getRandomValues(new Uint32Array(1))[0];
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

	await Promise.all([loadAssets(), loadFonts()]);

	const room = new Room();
	const backdrop = new Container({ label: 'backdrop' });
	backdrop.addChild(room, ...LAYERS.map(createLayer), room.buyButton);
	const look = new BonusLook(backdrop);
	const reels = new Reels(START_GRID);
	const counter = new WinCounter();
	const freeSpinsCounter = new FreeSpinsCounter();
	const freeSpinsModal = new Modal(FREE_SPINS_MODAL);
	const totalWinModal = new Modal(TOTAL_WIN_MODAL);
	const bigWinModal = new Modal(BIG_WIN_MODAL);
	const world = new Container({ label: 'world' });
	world.addChild(
		backdrop,
		look.scene,
		reels,
		counter,
		freeSpinsCounter,
		look.overlay,
		freeSpinsModal,
		totalWinModal,
		bigWinModal,
	);
	app.stage.addChild(world);

	room.buyButton.on('pointertap', () => events.onBuy());

	const fit = () => {
		const { width, height } = app.screen;
		const cover = Math.max(width / DESIGN.width, height / DESIGN.height);
		const scale = Math.min(cover, width / SAFE_AREA.width, height / SAFE_AREA.height);
		world.scale.set(scale);
		world.position.set((width - DESIGN.width * scale) / 2, (height - DESIGN.height * scale) / 2);
		const visibleLeft = Math.max(0, -world.x / scale) + EDGE_MARGIN;
		room.fitBuyButton(visibleLeft, SIDE_COLUMN_RIGHT);
		freeSpinsCounter.fit(visibleLeft, SIDE_COLUMN_RIGHT);
		events.onLayout({
			scale,
			originX: world.x,
			originY: world.y,
			hudTop: world.y + HUD.y * scale,
			hudWidth: width / scale,
		});
	};

	fit();
	app.renderer.on('resize', fit);

	const seed = readSeed();
	const random = createRandom(seed);
	const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
	const timingFor = (turbo: boolean) => (calm.matches ? CALM_SPIN : turbo ? TURBO_SPIN : NORMAL_SPIN);

	const open = async (modal: Modal, content: ModalContent) => {
		events.onModal(true);
		await modal.show(content);
		events.onModal(false);
	};

	const present = async (result: SpinOutcome, shown: number, bet: number) => {
		const cells = winningCells(result);
		if (result.total > 0 || cells.length > 0) {
			await Promise.all([counter.show(shown, shown - result.total), reels.showWins(cells)]);
		}
		if (result.total >= BIG_WIN * bet)
			await open(bigWinModal, { value: result.total, format: money, countUp: true });
		reels.dimAll(false);
	};

	const playFreeSpins = async (awarded: number, { bet, turbo }: SpinOptions) => {
		await open(freeSpinsModal, { value: awarded, format: String, hold: MODAL_TIMING.freeSpinsHold });
		room.showBuyButton(false);
		counter.hide();
		freeSpinsCounter.set(awarded);
		await Promise.all([look.set(true), freeSpinsCounter.show(true)]);

		let left = awarded;
		let total = 0;
		while (left > 0) {
			left--;
			freeSpinsCounter.set(left);
			events.onFreeSpins(left);
			const result = freeSpin(random, bet);
			await reels.spin(result.columns, timingFor(turbo));
			total += result.total;
			await present(result, total, bet);
			if (result.freeSpins > 0) {
				left += result.freeSpins;
				freeSpinsCounter.set(left);
				freeSpinsCounter.pulse();
				events.onFreeSpins(left);
			}
		}

		await open(totalWinModal, { value: total, format: money, countUp: total > 0 });
		events.onFreeSpins(null);
		counter.hide();
		await Promise.all([look.set(false), freeSpinsCounter.show(false)]);
		room.showBuyButton(true);
		return total;
	};

	const spin = async (options: SpinOptions) => {
		const result = spinSlot(random, options.bet);
		counter.hide();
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
