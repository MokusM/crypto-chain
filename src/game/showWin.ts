import { BIG_WIN } from '../constants/paytable';
import type { SpinOutcome } from '../slot/evaluate';
import { sound } from '../audio/Sound';
import { money } from '../utils/format';
import type { GameParts } from './parts';

const winningCells = (result: SpinOutcome) => [
	...result.lines.flatMap((win) => win.cells),
	...(result.scatterWin > 0 ? result.scatters : []),
];

export async function showWin({ view, round, modals }: GameParts, result: SpinOutcome, shown: number, bet: number) {
	const cells = winningCells(result);
	if (result.total > 0) sound.win(result.total / bet);
	if (result.total > 0 || cells.length > 0) {
		await Promise.all([view.counter.show(shown, shown - result.total), view.reels.showWins(cells)]);
	}
	if (result.total >= BIG_WIN * bet) {
		round.send({ type: 'bigWin' });
		sound.bigWin();
		await modals.open('bigWin', { value: result.total, format: money, countUp: true });
		round.send({ type: 'closed' });
	}
	view.reels.dimAll(false);
}
