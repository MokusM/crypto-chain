import { FREE_SPIN_WEIGHTS, REEL_WEIGHTS, STRIP_SEED } from '../constants/paytable';
import { SYMBOL_IDS, type SymbolId } from '../constants/symbols';
import { at } from '../utils/at';
import { createRandom, randomInt, type Random } from './random';

const swap = (symbols: SymbolId[], from: number, to: number) => {
	const first = at(symbols, from);
	symbols[from] = at(symbols, to);
	symbols[to] = first;
};

function shuffle(symbols: SymbolId[], random: Random) {
	for (let i = symbols.length - 1; i > 0; i--) swap(symbols, i, randomInt(random, i + 1));
	return symbols;
}

function spreadScatters(strip: SymbolId[]) {
	const around = (index: number, offset: number) => strip[(index + strip.length + offset) % strip.length];
	for (let i = 0; i < strip.length; i++) {
		if (strip[i] !== 'scatter') continue;
		for (const offset of [1, 2]) {
			const next = (i + offset) % strip.length;
			if (strip[next] !== 'scatter') continue;
			const free = strip.findIndex(
				(id, index) =>
					id !== 'scatter' &&
					around(index, -1) !== 'scatter' &&
					around(index, -2) !== 'scatter' &&
					around(index, 1) !== 'scatter' &&
					around(index, 2) !== 'scatter',
			);
			if (free >= 0) swap(strip, next, free);
		}
	}
	return strip;
}

export function buildStrips(weights = REEL_WEIGHTS, seed = STRIP_SEED) {
	const random = createRandom(seed);
	return weights.map((reel) => {
		const symbols = SYMBOL_IDS.flatMap((id) => Array<SymbolId>(reel[id]).fill(id));
		return spreadScatters(shuffle(symbols, random));
	});
}

export const STRIPS = buildStrips();

export const FREE_STRIPS = buildStrips(FREE_SPIN_WEIGHTS, STRIP_SEED + 1);

export function windowAt(strip: SymbolId[], stop: number, rows = 3) {
	return Array.from({ length: rows }, (_, row) => at(strip, (stop + row) % strip.length));
}
