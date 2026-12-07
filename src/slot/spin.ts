import type { SymbolId } from '../constants/symbols';
import { at } from '../utils/at';
import { evaluate, type SpinOutcome } from './evaluate';
import { randomInt, type Random } from './random';
import { STRIPS, windowAt } from './strips';

export interface SpinResult extends SpinOutcome {
	strips: SymbolId[][];
	stops: number[];
}

export function spin(random: Random, bet: number, strips = STRIPS): SpinResult {
	const stops = strips.map((strip) => randomInt(random, strip.length));
	const columns = strips.map((strip, reel) => windowAt(strip, at(stops, reel)));
	return { ...evaluate(columns, bet), strips, stops };
}
