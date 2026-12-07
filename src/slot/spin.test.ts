import { describe, expect, it } from 'vitest';
import { createRandom } from './random';
import { spin } from './spin';
import { FREE_STRIPS, STRIPS, windowAt } from './strips';

describe('spin', () => {
	it('returns the strips and stops that the columns were taken from', () => {
		for (const strips of [STRIPS, FREE_STRIPS]) {
			const random = createRandom(7);
			for (let index = 0; index < 50; index++) {
				const result = spin(random, 100, strips);
				expect(result.strips).toBe(strips);
				expect(result.columns).toEqual(
					strips.map((strip, reel) => windowAt(strip, result.stops[reel] ?? Number.NaN)),
				);
			}
		}
	});
});
