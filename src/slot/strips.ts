import { FREE_SPIN_WEIGHTS, REEL_WEIGHTS, STRIP_SEED } from '../constants/paytable';
import type { SymbolId } from '../constants/symbols';
import { createRandom, randomInt, type Random } from './random';

function shuffle(symbols: SymbolId[], random: Random) {
	for (let i = symbols.length - 1; i > 0; i--) {
		const j = randomInt(random, i + 1);
		[symbols[i], symbols[j]] = [symbols[j], symbols[i]];
	}
	return symbols;
}

function spreadScatters(strip: SymbolId[]) {
	for (let i = 0; i < strip.length; i++) {
		if (strip[i] !== 'scatter') continue;
		for (const offset of [1, 2]) {
			const next = (i + offset) % strip.length;
			if (strip[next] !== 'scatter') continue;
			const swap = strip.findIndex(
				(id, index) =>
					id !== 'scatter' &&
					strip[(index + strip.length - 1) % strip.length] !== 'scatter' &&
					strip[(index + strip.length - 2) % strip.length] !== 'scatter' &&
					strip[(index + 1) % strip.length] !== 'scatter' &&
					strip[(index + 2) % strip.length] !== 'scatter',
			);
			if (swap >= 0) [strip[next], strip[swap]] = [strip[swap], strip[next]];
		}
	}
	return strip;
}

export function buildStrips(weights = REEL_WEIGHTS, seed = STRIP_SEED) {
	const random = createRandom(seed);
	return weights.map((reel) => {
		const symbols = Object.entries(reel).flatMap(([id, count]) => Array<SymbolId>(count).fill(id as SymbolId));
		return spreadScatters(shuffle(symbols, random));
	});
}

export const STRIPS = buildStrips();

export const FREE_STRIPS = buildStrips(FREE_SPIN_WEIGHTS, STRIP_SEED + 1);

export function windowAt(strip: SymbolId[], stop: number, rows = 3) {
	return Array.from({ length: rows }, (_, row) => strip[(stop + row) % strip.length]);
}
