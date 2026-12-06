import { describe, expect, it } from 'vitest';
import { BUY_FREE_SPINS } from '../constants/paytable';
import { freeSpinRounds, playFreeSpins } from './freeSpins';
import { createRandom } from './random';

const BET = 1000;

describe('freeSpinRounds', () => {
	it('plays every awarded spin and adds retriggers to the spins left', () => {
		let retriggers = 0;
		for (let seed = 1; seed <= 400; seed++) {
			let left = BUY_FREE_SPINS.spins;
			let total = 0;
			let played = 0;
			for (const step of freeSpinRounds(createRandom(seed), BET, BUY_FREE_SPINS.spins)) {
				expect(step.left).toBe(left - 1 + step.outcome.freeSpins);
				if (step.outcome.freeSpins > 0) retriggers++;
				left = step.left;
				total += step.outcome.total;
				played++;
				expect(step.played).toBe(played);
				expect(step.total).toBeCloseTo(total, 6);
			}
			expect(left).toBe(0);
			expect(played).toBeGreaterThanOrEqual(BUY_FREE_SPINS.spins);
		}
		expect(retriggers).toBeGreaterThan(0);
	});

	it('repeats the same bonus for the same seed', () => {
		const first = [...freeSpinRounds(createRandom(42), BET, 10)].map((step) => step.outcome.columns);
		const second = [...freeSpinRounds(createRandom(42), BET, 10)].map((step) => step.outcome.columns);
		expect(second).toEqual(first);
	});

	it('plays nothing when no spins are awarded', () => {
		expect([...freeSpinRounds(createRandom(1), BET, 0)]).toEqual([]);
	});
});

describe('playFreeSpins', () => {
	it('sums the same rounds the game shows', () => {
		for (let seed = 1; seed <= 50; seed++) {
			const steps = [...freeSpinRounds(createRandom(seed), BET, 15)];
			const last = steps.at(-1);
			expect(playFreeSpins(createRandom(seed), BET, 15)).toEqual({
				played: steps.length,
				total: last?.total ?? 0,
			});
		}
	});
});
