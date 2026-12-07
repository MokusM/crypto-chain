import { Application } from 'pixi.js';
import { BUY_FREE_SPINS } from '../constants/paytable';
import { sceneFor } from '../constants/scenes';
import { CALM_SPIN, NORMAL_SPIN, TURBO_SPIN } from '../constants/timing';
import { createRandom } from '../slot/random';
import { spin as spinSlot } from '../slot/spin';
import { sound } from '../audio/Sound';
import { loadAssets } from './assets';
import { createLayout, type StageLayout } from './createLayout';
import { createModals } from './createModals';
import { createView } from './createView';
import { loadFonts } from './fonts';
import type { GameParts } from './parts';
import { playBonus } from './playBonus';
import { createRound, type RoundState } from './round';
import { showWin } from './showWin';
import { spinReels } from './spinReels';

declare global {
	var __PIXI_APP__: Application | undefined;
}

export interface SpinOptions {
	bet: number;
	turbo: boolean;
}

export interface RoundResult {
	win: number;
	bonus: number;
}

export interface GameEvents {
	onLayout: (layout: StageLayout) => void;
	onRound: (state: RoundState) => void;
}

const readSeed = () => {
	const fromUrl = Number(new URLSearchParams(location.search).get('seed'));
	return Number.isFinite(fromUrl) && fromUrl > 0 ? fromUrl : (crypto.getRandomValues(new Uint32Array(1))[0] ?? 1);
};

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

	const view = createView(app);
	const round = createRound((state) => {
		if (state.freeSpinsLeft !== null) view.freeSpinsCounter.set(state.freeSpinsLeft);
		view.buyButton.enable(state.phase === 'idle');
		events.onRound(state);
	});
	const layout = await createLayout(view, events.onLayout);
	const modals = createModals(view.modalLayer, layout.placeModal);
	void modals.loaded.then(layout.preloadBonus).catch((error) => console.error(error));

	const seed = readSeed();
	const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
	let turbo = false;
	const timing = () => (calm.matches ? CALM_SPIN : turbo ? TURBO_SPIN : NORMAL_SPIN);
	const game: GameParts = { view, round, modals, layout, random: createRandom(seed), timing };

	const openBuy = () => {
		if (!round.can({ type: 'openBuy' })) return false;
		round.send({ type: 'openBuy' });
		return true;
	};

	view.buyButton.on('pointertap', () => {
		if (openBuy()) sound.click();
	});

	const play = async (options: SpinOptions, steps: (bet: number) => Promise<RoundResult>) => {
		turbo = options.turbo;
		try {
			const result = await steps(options.bet);
			round.send({ type: 'done' });
			return result;
		} catch (error) {
			round.send({ type: 'reset' });
			throw error;
		}
	};

	const spin = (options: SpinOptions) =>
		play(options, async (bet) => {
			round.send({ type: 'spin' });
			const result = spinSlot(game.random, bet);
			view.counter.hide();
			await spinReels(game, result.columns);
			await showWin(game, result, result.total, bet);
			const bonus = result.freeSpins > 0 ? await playBonus(game, result.freeSpins, bet) : 0;
			return { win: result.total, bonus };
		});

	const buyFreeSpins = (options: SpinOptions) =>
		play(options, async (bet) => {
			view.counter.hide();
			const bonus = await playBonus(game, BUY_FREE_SPINS.spins, bet);
			return { win: 0, bonus };
		});

	return {
		seed,
		round: () => round.state,
		spin,
		buyFreeSpins,
		openBuy,
		cancelBuy: () => {
			if (round.can({ type: 'cancelBuy' })) round.send({ type: 'cancelBuy' });
		},
		destroy: () => app.destroy(true, { children: true }),
	};
}

export type Game = Awaited<ReturnType<typeof createGame>>;
