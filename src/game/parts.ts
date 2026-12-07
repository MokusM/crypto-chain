import type { SpinTiming } from '../constants/timing';
import type { Random } from '../slot/random';
import type { Layout } from './createLayout';
import type { Modals } from './createModals';
import type { GameView } from './createView';
import type { Round } from './round';

export interface GameParts {
	view: GameView;
	round: Round;
	modals: Modals;
	layout: Layout;
	random: Random;
	timing: () => SpinTiming;
}
