import type { Random } from './random';
import { spin } from './spin';
import { FREE_STRIPS } from './strips';

export const freeSpin = (random: Random, bet: number) => spin(random, bet, FREE_STRIPS);

export function playFreeSpins(random: Random, bet: number, awarded: number) {
	let left = awarded;
	let played = 0;
	let total = 0;
	while (left > 0) {
		const result = freeSpin(random, bet);
		left += result.freeSpins - 1;
		played++;
		total += result.total;
	}
	return { played, total };
}
