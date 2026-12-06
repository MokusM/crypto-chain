import { describe, expect, it } from 'vitest';
import { FREE_SPIN_WEIGHTS, REEL_WEIGHTS, RTP } from '../constants/paytable';
import { SYMBOL_IDS, type SymbolId } from '../constants/symbols';
import { evaluate } from './evaluate';
import { gameStats, reelSetStats } from './rtp';
import { FREE_STRIPS, STRIPS, windowAt } from './strips';

const SMALL_STRIPS: SymbolId[][] = [
	['wild', 'bull', 'scatter', 'solana', 'bear', 'litecoin'],
	['bull', 'wild', 'litecoin', 'scatter', 'solana', 'wild', 'bear'],
	['solana', 'bull', 'wild', 'scatter', 'litecoin'],
	['wild', 'bear', 'solana', 'bull', 'scatter', 'litecoin'],
	['bull', 'scatter', 'solana', 'wild', 'bear'],
];

function bruteForce(strips: SymbolId[][]) {
	let combinations = 0;
	let win = 0;
	let scatterWin = 0;
	let freeSpins = 0;
	const walk = (columns: SymbolId[][]) => {
		const strip = strips[columns.length];
		if (!strip) {
			const outcome = evaluate(columns, 1);
			combinations++;
			win += outcome.total - outcome.scatterWin;
			scatterWin += outcome.scatterWin;
			freeSpins += outcome.freeSpins;
			return;
		}
		strip.forEach((_, stop) => walk([...columns, windowAt(strip, stop)]));
	};
	walk([]);
	return {
		lines: win / combinations,
		scatters: scatterWin / combinations,
		freeSpins: freeSpins / combinations,
	};
}

describe('reel strips', () => {
	it('hold exactly the symbols from the weights', () => {
		const sets: [SymbolId[][], typeof REEL_WEIGHTS][] = [
			[STRIPS, REEL_WEIGHTS],
			[FREE_STRIPS, FREE_SPIN_WEIGHTS],
		];
		for (const [strips, weights] of sets) {
			strips.forEach((strip, reel) => {
				for (const id of SYMBOL_IDS) {
					expect(strip.filter((symbol) => symbol === id)).toHaveLength(weights[reel]?.[id] ?? -1);
				}
			});
		}
	});
});

describe('reelSetStats', () => {
	it('matches a brute force over every stop with the real evaluate', () => {
		const exact = bruteForce(SMALL_STRIPS);
		const stats = reelSetStats(SMALL_STRIPS);
		expect(stats.lines).toBeCloseTo(exact.lines, 12);
		expect(stats.scatters).toBeCloseTo(exact.scatters, 12);
		expect(stats.freeSpins).toBeCloseTo(exact.freeSpins, 12);
	});
});

describe('gameStats', () => {
	const stats = gameStats();

	it('gives the RTP shown in the paytable', () => {
		expect(stats.rtp).toBeCloseTo(RTP, 8);
	});

	it('keeps the demo math in its range', () => {
		expect(stats.rtp).toBeGreaterThan(0.95);
		expect(stats.rtp).toBeLessThan(1);
		expect(stats.buy).toBeLessThan(1);
		expect(stats.free.freeSpins).toBeLessThan(1);
		expect(1 / stats.base.trigger).toBeGreaterThan(40);
		expect(1 / stats.base.trigger).toBeLessThan(60);
	});
});
