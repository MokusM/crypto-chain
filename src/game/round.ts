export type RoundPhase =
	| 'idle'
	| 'buyDialog'
	| 'spinning'
	| 'showingWin'
	| 'bigWin'
	| 'bonusIntro'
	| 'freeSpins'
	| 'totalWin'
	| 'bonusOutro';

export interface RoundState {
	phase: RoundPhase;
	freeSpinsLeft: number | null;
}

export type RoundEvent =
	| { type: 'spin' }
	| { type: 'openBuy' }
	| { type: 'cancelBuy' }
	| { type: 'stopped' }
	| { type: 'bigWin' }
	| { type: 'closed' }
	| { type: 'bonus'; spins: number }
	| { type: 'freeSpin'; left: number }
	| { type: 'retrigger'; left: number }
	| { type: 'totalWin' }
	| { type: 'done' }
	| { type: 'reset' };

type EventType = RoundEvent['type'];

export const IDLE: RoundState = { phase: 'idle', freeSpinsLeft: null };

const NEXT: Record<Exclude<EventType, 'reset'>, Partial<Record<RoundPhase, RoundPhase>>> = {
	spin: { idle: 'spinning' },
	openBuy: { idle: 'buyDialog' },
	cancelBuy: { buyDialog: 'idle' },
	stopped: { spinning: 'showingWin' },
	bigWin: { showingWin: 'bigWin' },
	closed: { bigWin: 'showingWin', bonusIntro: 'freeSpins', totalWin: 'bonusOutro' },
	bonus: { buyDialog: 'bonusIntro', showingWin: 'bonusIntro' },
	freeSpin: { freeSpins: 'spinning', showingWin: 'spinning' },
	retrigger: { showingWin: 'showingWin' },
	totalWin: { showingWin: 'totalWin' },
	done: { showingWin: 'idle', bonusOutro: 'idle' },
};

const NEEDS_BONUS: Partial<Record<EventType, boolean>> = {
	bonus: false,
	freeSpin: true,
	retrigger: true,
	totalWin: true,
	done: false,
};

const MODAL_PHASES: RoundPhase[] = ['bigWin', 'bonusIntro', 'totalWin'];

const IDLE_PHASES: RoundPhase[] = ['idle', 'buyDialog'];

export const inBonus = (state: RoundState) => state.freeSpinsLeft !== null;

export const showsModal = (state: RoundState) => MODAL_PHASES.includes(state.phase);

export const isPlaying = (state: RoundState) => !IDLE_PHASES.includes(state.phase);

const freeSpinsAfter = (state: RoundState, event: RoundEvent) => {
	if (event.type === 'bonus') return event.spins;
	if (event.type === 'freeSpin' || event.type === 'retrigger') return event.left;
	if (event.type === 'closed' && state.phase === 'totalWin') return null;
	return state.freeSpinsLeft;
};

export function transition(state: RoundState, event: RoundEvent): RoundState | null {
	if (event.type === 'reset') return IDLE;
	const phase = NEXT[event.type][state.phase];
	const needsBonus = NEEDS_BONUS[event.type];
	if (!phase || (needsBonus !== undefined && needsBonus !== inBonus(state))) return null;
	return { phase, freeSpinsLeft: freeSpinsAfter(state, event) };
}

export function createRound(onChange: (state: RoundState) => void) {
	let state = IDLE;
	return {
		get state() {
			return state;
		},
		can: (event: RoundEvent) => transition(state, event) !== null,
		send(event: RoundEvent) {
			const next = transition(state, event);
			if (!next) throw new Error(`Round: "${event.type}" is not allowed in "${state.phase}"`);
			state = next;
			onChange(state);
		},
	};
}

export type Round = ReturnType<typeof createRound>;
