import { BIG_WIN, PAYLINES } from '../src/constants/paytable';
import { SYMBOL_IDS, type SymbolId } from '../src/constants/symbols';
import { evaluateLine, freeSpinsFor, scatterPay } from '../src/slot/evaluate';
import { gameStats, reelSetStats, type ReelSetStats } from '../src/slot/rtp';
import { FREE_STRIPS, STRIPS, windowAt } from '../src/slot/strips';
import { at } from '../src/utils/at';

const KINDS = SYMBOL_IDS.length;
const LINES = PAYLINES.length;
const MAX_SCATTERS = 16;

interface Enumerated {
	stats: ReelSetStats;
	hits: number;
	bigWins: number;
	maxWin: number;
}

function lineTable(reels: number) {
	const table = new Float64Array(KINDS ** reels);
	table.forEach((_, code) => {
		const symbols: SymbolId[] = [];
		let rest = code;
		for (let reel = reels - 1; reel >= 0; reel--) {
			symbols.unshift(at(SYMBOL_IDS, rest % KINDS));
			rest = Math.floor(rest / KINDS);
		}
		table[code] = evaluateLine(symbols)?.multiplier ?? 0;
	});
	return table;
}

function prepareReel(strip: SymbolId[], reel: number, reels: number) {
	const place = KINDS ** (reels - 1 - reel);
	const codes = new Int32Array(strip.length * LINES);
	const scatters = new Uint8Array(strip.length);
	strip.forEach((_, stop) => {
		const window = windowAt(strip, stop);
		scatters[stop] = window.filter((id) => id === 'scatter').length;
		PAYLINES.forEach((rows, line) => {
			codes[stop * LINES + line] = SYMBOL_IDS.indexOf(at(window, at(rows, reel))) * place;
		});
	});
	return { codes, scatters, length: strip.length };
}

function enumerate(strips: SymbolId[][]): Enumerated {
	if (strips.length !== 5) throw new Error('Enumeration expects 5 reels');
	const table = lineTable(strips.length);
	const [r0, r1, r2, r3, r4] = strips.map((strip, reel) => prepareReel(strip, reel, strips.length));
	if (!r0 || !r1 || !r2 || !r3 || !r4) throw new Error('Enumeration expects 5 reels');
	const scatterLineWin = Float64Array.from({ length: MAX_SCATTERS }, (_, count) => scatterPay(count) * LINES);
	const bigWin = BIG_WIN * LINES;
	const ways = new Float64Array(MAX_SCATTERS);
	const first = new Int32Array(LINES);
	const second = new Int32Array(LINES);
	const third = new Int32Array(LINES);
	let lineSum = 0;
	let hits = 0;
	let bigWins = 0;
	let maxWin = 0;

	for (let a = 0; a < r0.length; a++) {
		for (let b = 0; b < r1.length; b++) {
			for (let line = 0; line < LINES; line++) {
				first[line] = (r0.codes[a * LINES + line] ?? 0) + (r1.codes[b * LINES + line] ?? 0);
			}
			const scattersAB = (r0.scatters[a] ?? 0) + (r1.scatters[b] ?? 0);
			for (let c = 0; c < r2.length; c++) {
				for (let line = 0; line < LINES; line++) {
					second[line] = (first[line] ?? 0) + (r2.codes[c * LINES + line] ?? 0);
				}
				const scattersABC = scattersAB + (r2.scatters[c] ?? 0);
				for (let d = 0; d < r3.length; d++) {
					for (let line = 0; line < LINES; line++) {
						third[line] = (second[line] ?? 0) + (r3.codes[d * LINES + line] ?? 0);
					}
					const scattersABCD = scattersABC + (r3.scatters[d] ?? 0);
					for (let e = 0; e < r4.length; e++) {
						let win = 0;
						for (let line = 0; line < LINES; line++) {
							win += table[(third[line] ?? 0) + (r4.codes[e * LINES + line] ?? 0)] ?? 0;
						}
						const scatters = scattersABCD + (r4.scatters[e] ?? 0);
						ways[scatters] = (ways[scatters] ?? 0) + 1;
						lineSum += win;
						win += scatterLineWin[scatters] ?? 0;
						if (win > 0) hits++;
						if (win >= bigWin) bigWins++;
						if (win > maxWin) maxWin = win;
					}
				}
			}
		}
	}

	const combinations = strips.reduce((product, strip) => product * strip.length, 1);
	const expected = (value: (count: number) => number) =>
		ways.reduce((sum, count, scatters) => sum + count * value(scatters), 0) / combinations;
	return {
		stats: {
			combinations,
			lines: lineSum / LINES / combinations,
			scatters: expected(scatterPay),
			freeSpins: expected(freeSpinsFor),
			trigger: expected((count) => (freeSpinsFor(count) > 0 ? 1 : 0)),
		},
		hits,
		bigWins,
		maxWin: maxWin / LINES,
	};
}

const started = performance.now();
const base = enumerate(STRIPS);
const free = enumerate(FREE_STRIPS);
const seconds = ((performance.now() - started) / 1000).toFixed(1);
const game = gameStats(base.stats, free.stats);
const quick = gameStats(reelSetStats(STRIPS), reelSetStats(FREE_STRIPS));

const percent = (value: number, digits = 4) => `${(value * 100).toFixed(digits)}%`;
const combinations = base.stats.combinations;

console.log(
	`combinations     ${combinations.toLocaleString('en-US')} base, ${free.stats.combinations.toLocaleString('en-US')} free (${seconds} s)`,
);
console.log(`RTP              ${percent(game.rtp)}`);
console.log(`  base lines     ${percent(base.stats.lines)}`);
console.log(`  base scatters  ${percent(base.stats.scatters)}`);
console.log(`  free spins     ${percent(game.bonus)}`);
console.log(`hit rate         1 in ${(combinations / base.hits).toFixed(3)}`);
console.log(`free spins       1 in ${(1 / base.stats.trigger).toFixed(2)}`);
console.log(`  average win    ${game.bonusWin.toFixed(2)}× bet`);
console.log(`  average spins  ${game.bonusSpins.toFixed(2)}`);
console.log(`big win          1 in ${(combinations / base.bigWins).toFixed(1)} (${BIG_WIN}× bet or more)`);
console.log(`max base win     ${base.maxWin}× bet`);
console.log(`buy RTP          ${percent(game.buy)}`);
console.log(`matches rtp.ts   ${Math.abs(game.rtp - quick.rtp) < 1e-12 && Math.abs(game.buy - quick.buy) < 1e-12}`);
