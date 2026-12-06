import type { SpinOutcome } from './evaluate';
import type { Random } from './random';
import { spin } from './spin';
import { FREE_STRIPS } from './strips';

export interface FreeSpinStep {
	outcome: SpinOutcome;
	left: number;
	played: number;
	total: number;
}

export const freeSpin = (random: Random, bet: number) => spin(random, bet, FREE_STRIPS);

export function* freeSpinRounds(random: Random, bet: number, awarded: number): Generator<FreeSpinStep> {
	let left = awarded;
	let played = 0;
	let total = 0;
	while (left > 0) {
		const outcome = freeSpin(random, bet);
		left += outcome.freeSpins - 1;
		played++;
		total += outcome.total;
		yield { outcome, left, played, total };
	}
}

export function playFreeSpins(random: Random, bet: number, awarded: number) {
	let result = { played: 0, total: 0 };
	for (const { played, total } of freeSpinRounds(random, bet, awarded)) result = { played, total };
	return result;
}
