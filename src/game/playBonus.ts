import { MODAL_TIMING } from '../constants/timing';
import { freeSpinRounds } from '../slot/freeSpins';
import { sound } from '../audio/Sound';
import { money } from '../utils/format';
import type { GameParts } from './parts';
import { showWin } from './showWin';
import { spinReels } from './spinReels';

export async function playBonus(game: GameParts, awarded: number, bet: number) {
	const { view, round, modals, layout, random } = game;
	round.send({ type: 'bonus', spins: awarded });
	const art = layout.enterBonus();
	sound.freeSpins();
	await modals.open('freeSpins', { value: awarded, format: String, hold: MODAL_TIMING.freeSpinsHold });
	round.send({ type: 'closed' });
	const withArt = await art;
	view.buyButton.show(false);
	view.counter.hide();
	if (withArt) await Promise.all([view.look.set(true), view.freeSpinsCounter.show(true)]);

	let total = 0;
	for (const step of freeSpinRounds(random, bet, awarded)) {
		const { outcome, left } = step;
		round.send({ type: 'freeSpin', left: left - outcome.freeSpins });
		await spinReels(game, outcome.columns);
		total = step.total;
		await showWin(game, outcome, total, bet);
		if (outcome.freeSpins > 0) {
			round.send({ type: 'retrigger', left });
			view.freeSpinsCounter.pulse();
		}
	}

	round.send({ type: 'totalWin' });
	if (total > 0) sound.bigWin();
	await modals.open('totalWin', { value: total, format: money, countUp: total > 0 });
	round.send({ type: 'closed' });
	view.counter.hide();
	if (withArt) await Promise.all([view.look.set(false), view.freeSpinsCounter.show(false)]);
	layout.leaveBonus();
	view.buyButton.show(true);
	return total;
}
