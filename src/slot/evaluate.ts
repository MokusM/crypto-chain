import { FREE_SPINS_AWARD, LINE_PAYS, PAYLINES, SCATTER_PAYS } from '../constants/paytable';
import type { SymbolId } from '../constants/symbols';
import { at } from '../utils/at';

export interface Cell {
	column: number;
	row: number;
}

export interface LineWin {
	line: number;
	symbol: SymbolId;
	count: number;
	amount: number;
	cells: Cell[];
}

export interface LineHit {
	symbol: SymbolId;
	count: number;
	multiplier: number;
}

export interface SpinOutcome {
	columns: SymbolId[][];
	lines: LineWin[];
	scatters: Cell[];
	scatterWin: number;
	freeSpins: number;
	total: number;
}

const isPayingCount = (count: number): count is 3 | 4 | 5 => count === 3 || count === 4 || count === 5;

const pay = (symbol: SymbolId, count: number) => (isPayingCount(count) ? (LINE_PAYS[symbol]?.[count] ?? 0) : 0);

const runOf = (symbols: SymbolId[], matches: (id: SymbolId) => boolean) => {
	let run = 0;
	while (run < symbols.length && matches(at(symbols, run))) run++;
	return run;
};

export function evaluateLine(symbols: SymbolId[]): LineHit | null {
	const wildRun = runOf(symbols, (id) => id === 'wild');
	let best: LineHit = { symbol: 'wild', count: wildRun, multiplier: pay('wild', wildRun) };
	const target = symbols.find((id) => id !== 'wild');
	if (target && target !== 'scatter') {
		const run = runOf(symbols, (id) => id === target || id === 'wild');
		const multiplier = pay(target, run);
		if (multiplier > best.multiplier) best = { symbol: target, count: run, multiplier };
	}
	return best.multiplier > 0 ? best : null;
}

export const scatterPay = (count: number) => SCATTER_PAYS[Math.min(count, 5)] ?? 0;

export const freeSpinsFor = (count: number) => FREE_SPINS_AWARD[Math.min(count, 5)] ?? 0;

export function evaluate(columns: SymbolId[][], bet: number): SpinOutcome {
	const lineBet = bet / PAYLINES.length;
	const lines: LineWin[] = [];

	PAYLINES.forEach((rows, line) => {
		const symbols = rows.map((row, column) => at(at(columns, column), row));
		const win = evaluateLine(symbols);
		if (!win) return;
		lines.push({
			line,
			symbol: win.symbol,
			count: win.count,
			amount: win.multiplier * lineBet,
			cells: rows.slice(0, win.count).map((row, column) => ({ column, row })),
		});
	});

	const scatters = columns.flatMap((column, columnIndex) =>
		column.flatMap((id, row) => (id === 'scatter' ? [{ column: columnIndex, row }] : [])),
	);
	const scatterWin = scatterPay(scatters.length) * bet;
	const total = lines.reduce((sum, win) => sum + win.amount, 0) + scatterWin;
	const freeSpins = freeSpinsFor(scatters.length);

	return { columns, lines, scatters, scatterWin, freeSpins, total };
}
