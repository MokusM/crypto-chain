import { at } from '../utils/at';
import { evaluate } from './evaluate';
import { randomInt, type Random } from './random';
import { STRIPS, windowAt } from './strips';

export function spin(random: Random, bet: number, strips = STRIPS) {
	const stops = strips.map((strip) => randomInt(random, strip.length));
	const columns = strips.map((strip, reel) => windowAt(strip, at(stops, reel)));
	return { stops, ...evaluate(columns, bet) };
}
