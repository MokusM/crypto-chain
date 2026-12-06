import { BUY_FREE_SPINS } from '../constants/paytable';
import { SYMBOL_IDS, type SymbolId } from '../constants/symbols';
import { at } from '../utils/at';
import { evaluateLine, freeSpinsFor, scatterPay } from './evaluate';
import { FREE_STRIPS, STRIPS, windowAt } from './strips';

export interface ReelSetStats {
	combinations: number;
	lines: number;
	scatters: number;
	freeSpins: number;
	trigger: number;
}

export interface GameStats {
	rtp: number;
	base: ReelSetStats;
	free: ReelSetStats;
	bonus: number;
	bonusSpins: number;
	bonusWin: number;
	buy: number;
}

const add = (list: number[], index: number, value: number) => {
	list[index] = (list[index] ?? 0) + value;
};

export function scatterCounts(strips: SymbolId[][]) {
	return strips.reduce<number[]>(
		(combined, strip) => {
			const reel: number[] = [];
			strip.forEach((_, stop) => {
				add(reel, windowAt(strip, stop).filter((id) => id === 'scatter').length, 1);
			});
			const next: number[] = [];
			combined.forEach((left, i) => reel.forEach((right, j) => add(next, i + j, left * right)));
			return next;
		},
		[1],
	);
}

export function lineWeightSum(strips: SymbolId[][]) {
	const counts = strips.map((strip) => SYMBOL_IDS.map((id) => strip.filter((symbol) => symbol === id).length));
	let sum = 0;
	const walk = (reel: number, symbols: SymbolId[], weight: number) => {
		if (reel === strips.length) {
			sum += weight * (evaluateLine(symbols)?.multiplier ?? 0);
			return;
		}
		SYMBOL_IDS.forEach((id, index) => {
			const count = at(at(counts, reel), index);
			if (count > 0) walk(reel + 1, [...symbols, id], weight * count);
		});
	};
	walk(0, [], 1);
	return sum;
}

export function reelSetStats(strips: SymbolId[][]): ReelSetStats {
	const combinations = strips.reduce((product, strip) => product * strip.length, 1);
	const scatters = scatterCounts(strips);
	const expected = (value: (count: number) => number) =>
		scatters.reduce((sum, ways, count) => sum + ways * value(count), 0) / combinations;
	return {
		combinations,
		lines: lineWeightSum(strips) / combinations,
		scatters: expected(scatterPay),
		freeSpins: expected(freeSpinsFor),
		trigger: expected((count) => (freeSpinsFor(count) > 0 ? 1 : 0)),
	};
}

export function gameStats(base = reelSetStats(STRIPS), free = reelSetStats(FREE_STRIPS)): GameStats {
	const spinsPerAward = 1 / (1 - free.freeSpins);
	const winPerAward = (free.lines + free.scatters) * spinsPerAward;
	const bonus = base.freeSpins * winPerAward;
	const awardedPerTrigger = base.freeSpins / base.trigger;
	return {
		rtp: base.lines + base.scatters + bonus,
		base,
		free,
		bonus,
		bonusSpins: awardedPerTrigger * spinsPerAward,
		bonusWin: awardedPerTrigger * winPerAward,
		buy: (BUY_FREE_SPINS.spins * winPerAward) / BUY_FREE_SPINS.price,
	};
}
