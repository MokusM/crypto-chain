import { Application, Container } from 'pixi.js';
import { CURRENCY } from '../constants/hud';
import { DESIGN, EDGE_MARGIN, HUD, LAYERS, SAFE_AREA, SIDE_COLUMN_RIGHT } from '../constants/layout';
import { BUY_FREE_SPINS } from '../constants/paytable';
import { START_GRID } from '../constants/symbols';
import { CALM_SPIN, NORMAL_SPIN, TURBO_SPIN } from '../constants/timing';
import type { SpinOutcome } from '../slot/evaluate';
import { freeSpin } from '../slot/freeSpins';
import { createRandom } from '../slot/random';
import { spin as spinSlot } from '../slot/spin';
import { loadAssets } from './assets';
import { Banner } from './Banner';
import { BonusLook } from './BonusLook';
import { createLayer } from './createLayer';
import { loadFonts } from './fonts';
import { FreeSpinsCounter } from './FreeSpinsCounter';
import { Reels } from './Reels';
import { Room } from './Room';
import { WinCounter } from './WinCounter';

declare global {
	var __PIXI_APP__: Application | undefined;
}

export interface StageLayout {
	scale: number;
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
}

const readSeed = () => {
	const fromUrl = Number(new URLSearchParams(location.search).get('seed'));
	return Number.isFinite(fromUrl) && fromUrl > 0 ? fromUrl : crypto.getRandomValues(new Uint32Array(1))[0];
};

const money = (value: number) => `${Math.round(value).toLocaleString('en-US')} ${CURRENCY}`;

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
	const banner = new Banner();
	const world = new Container({ label: 'world' });
	world.addChild(backdrop, reels, counter, freeSpinsCounter, look.overlay, banner);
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
		events.onLayout({ scale, hudTop: world.y + HUD.y * scale, hudWidth: width / scale });
	};

	fit();
	app.renderer.on('resize', fit);

	const seed = readSeed();
	const random = createRandom(seed);
	const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
	const timingFor = (turbo: boolean) => (calm.matches ? CALM_SPIN : turbo ? TURBO_SPIN : NORMAL_SPIN);

	const present = async (result: SpinOutcome, shown: number) => {
		const cells = winningCells(result);
		if (result.total > 0 || cells.length > 0) {
			await Promise.all([counter.show(shown, shown - result.total), reels.showWins(cells)]);
		}
		reels.dimAll(false);
	};

	const playFreeSpins = async (awarded: number, { bet, turbo }: SpinOptions) => {
		await banner.show({ title: 'FREE SPINS', value: awarded, format: String, hold: 2.5 });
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
			await present(result, total);
			if (result.freeSpins > 0) {
				left += result.freeSpins;
				freeSpinsCounter.set(left);
				freeSpinsCounter.pulse();
				events.onFreeSpins(left);
			}
		}

		await banner.show({ title: 'TOTAL WIN', value: total, format: money, countUp: total > 0 });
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
		await present(result, result.total);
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
