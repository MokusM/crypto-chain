import { FREE_SPINS_AWARD, LINE_PAYS, PAYLINES, SCATTER_PAYS } from '../constants/paytable';
import type { SymbolId } from '../constants/symbols';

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

export interface SpinOutcome {
	columns: SymbolId[][];
	lines: LineWin[];
	scatters: Cell[];
	scatterWin: number;
	freeSpins: number;
	total: number;
}

const pay = (symbol: SymbolId, count: number) => (count >= 3 ? (LINE_PAYS[symbol]?.[count as 3 | 4 | 5] ?? 0) : 0);

function evaluateLine(symbols: SymbolId[]) {
	let wildRun = 0;
	while (wildRun < symbols.length && symbols[wildRun] === 'wild') wildRun++;

	const target = symbols.find((id) => id !== 'wild');
	let run = 0;
	if (target && target !== 'scatter') {
		while (run < symbols.length && (symbols[run] === target || symbols[run] === 'wild')) run++;
	}

	const wildPay = pay('wild', wildRun);
	const targetPay = target && target !== 'scatter' ? pay(target, run) : 0;
	if (wildPay === 0 && targetPay === 0) return null;
	return wildPay >= targetPay
		? { symbol: 'wild' as SymbolId, count: wildRun, multiplier: wildPay }
		: { symbol: target as SymbolId, count: run, multiplier: targetPay };
}

export function evaluate(columns: SymbolId[][], bet: number): SpinOutcome {
	const lineBet = bet / PAYLINES.length;
	const lines: LineWin[] = [];

	PAYLINES.forEach((rows, line) => {
		const symbols = rows.map((row, column) => columns[column][row]);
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
	const scatterWin = (SCATTER_PAYS[Math.min(scatters.length, 5)] ?? 0) * bet;
	const total = lines.reduce((sum, win) => sum + win.amount, 0) + scatterWin;

	const freeSpins = FREE_SPINS_AWARD[Math.min(scatters.length, 5)] ?? 0;

	return { columns, lines, scatters, scatterWin, freeSpins, total };
}
