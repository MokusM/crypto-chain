import { describe, expect, it } from 'vitest';
import { FREE_SPINS_AWARD, LINE_PAYS, PAYLINES, SCATTER_PAYS } from '../constants/paytable';
import type { SymbolId } from '../constants/symbols';
import { evaluate, evaluateLine } from './evaluate';

const BET = 1000;
const LINE_BET = BET / PAYLINES.length;

const grid = (rows: SymbolId[][]) => rows[0]?.map((_, column) => rows.map((row) => row[column] ?? 'litecoin')) ?? [];

const FILLER: SymbolId[][] = [
	['bitcoin', 'solana', 'shib', 'ethereum', 'bull'],
	['ethereum', 'bear', 'litecoin', 'shib', 'solana'],
	['shib', 'ethereum', 'bitcoin', 'bear', 'litecoin'],
];

describe('evaluateLine', () => {
	it('pays three or more of a kind from the left', () => {
		expect(evaluateLine(['bull', 'bull', 'bull', 'bear', 'bull'])).toEqual({
			symbol: 'bull',
			count: 3,
			multiplier: LINE_PAYS.bull?.[3],
		});
		expect(evaluateLine(['bear', 'bear', 'bear', 'bear', 'bear'])?.multiplier).toBe(LINE_PAYS.bear?.[5]);
	});

	it('pays nothing for two of a kind or a run that does not start on the first reel', () => {
		expect(evaluateLine(['bull', 'bull', 'bear', 'bull', 'bull'])).toBeNull();
		expect(evaluateLine(['bear', 'bull', 'bull', 'bull', 'bull'])).toBeNull();
	});

	it('lets wild stand in for any paying symbol', () => {
		expect(evaluateLine(['wild', 'shib', 'wild', 'shib', 'bear'])).toEqual({
			symbol: 'shib',
			count: 4,
			multiplier: LINE_PAYS.shib?.[4],
		});
	});

	it('pays wilds on their own when that is worth more', () => {
		expect(evaluateLine(['wild', 'wild', 'wild', 'litecoin', 'bear'])).toEqual({
			symbol: 'wild',
			count: 3,
			multiplier: LINE_PAYS.wild?.[3],
		});
		expect(evaluateLine(['wild', 'wild', 'wild', 'wild', 'wild'])?.multiplier).toBe(LINE_PAYS.wild?.[5]);
	});

	it('keeps the symbol run when wilds alone pay less', () => {
		expect(evaluateLine(['wild', 'wild', 'wild', 'bull', 'bull'])).toEqual({
			symbol: 'bull',
			count: 5,
			multiplier: LINE_PAYS.bull?.[5],
		});
	});

	it('never lets wild replace scatter', () => {
		expect(evaluateLine(['scatter', 'scatter', 'scatter', 'bull', 'bull'])).toBeNull();
		expect(evaluateLine(['wild', 'scatter', 'scatter', 'bull', 'bull'])).toBeNull();
		expect(evaluateLine(['wild', 'wild', 'wild', 'scatter', 'bull'])?.symbol).toBe('wild');
	});
});

describe('evaluate', () => {
	it('returns no win on a grid without matches', () => {
		const outcome = evaluate(grid(FILLER), BET);
		expect(outcome.lines).toEqual([]);
		expect(outcome.total).toBe(0);
		expect(outcome.freeSpins).toBe(0);
	});

	it('pays each line in line bets and marks the winning cells', () => {
		const rows = FILLER.map((row) => [...row]);
		rows[1] = ['bull', 'bull', 'bull', 'bull', 'solana'];
		const outcome = evaluate(grid(rows), BET);
		expect(outcome.lines).toEqual([
			{
				line: 0,
				symbol: 'bull',
				count: 4,
				amount: (LINE_PAYS.bull?.[4] ?? 0) * LINE_BET,
				cells: [0, 1, 2, 3].map((column) => ({ column, row: 1 })),
			},
		]);
		expect(outcome.total).toBe((LINE_PAYS.bull?.[4] ?? 0) * LINE_BET);
	});

	it('adds up wins on several lines', () => {
		const rows: SymbolId[][] = [
			['solana', 'solana', 'solana', 'bear', 'litecoin'],
			['solana', 'solana', 'solana', 'shib', 'bear'],
			['solana', 'solana', 'solana', 'bitcoin', 'ethereum'],
		];
		const outcome = evaluate(grid(rows), BET);
		expect(outcome.lines).toHaveLength(PAYLINES.length);
		expect(outcome.total).toBe(PAYLINES.length * (LINE_PAYS.solana?.[3] ?? 0) * LINE_BET);
	});

	it('pays scatters anywhere in total bets and awards free spins', () => {
		for (const count of [3, 4, 5]) {
			const rows = FILLER.map((row) => [...row]);
			for (let column = 0; column < count; column++) {
				const row = rows[column % 3];
				if (row) row[column] = 'scatter';
			}
			const outcome = evaluate(grid(rows), BET);
			expect(outcome.scatters).toHaveLength(count);
			expect(outcome.scatterWin).toBe((SCATTER_PAYS[count] ?? 0) * BET);
			expect(outcome.freeSpins).toBe(FREE_SPINS_AWARD[count]);
			expect(outcome.total).toBe(outcome.scatterWin);
		}
	});

	it('pays nothing for two scatters', () => {
		const rows = FILLER.map((row) => [...row]);
		rows[0] = ['scatter', 'solana', 'scatter', 'ethereum', 'bull'];
		const outcome = evaluate(grid(rows), BET);
		expect(outcome.scatters).toHaveLength(2);
		expect(outcome.scatterWin).toBe(0);
		expect(outcome.freeSpins).toBe(0);
	});

	it('scales every win with the bet', () => {
		const rows = FILLER.map((row) => [...row]);
		rows[0] = ['wild', 'wild', 'wild', 'wild', 'wild'];
		const small = evaluate(grid(rows), BET);
		const large = evaluate(grid(rows), BET * 50);
		expect(large.total).toBe(small.total * 50);
	});
});
