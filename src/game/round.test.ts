import { describe, expect, it, vi } from 'vitest';
import {
	IDLE,
	createRound,
	isPlaying,
	showsModal,
	transition,
	type RoundEvent,
	type RoundPhase,
	type RoundState,
} from './round';

const run = (events: RoundEvent[], from: RoundState = IDLE) =>
	events.reduce<RoundState[]>((states, event) => {
		const last = states.at(-1) ?? from;
		const next = transition(last, event);
		if (!next) throw new Error(`${event.type} rejected in ${last.phase}`);
		return [...states, next];
	}, []);

const phases = (states: RoundState[]) => states.map((state) => state.phase);

const at = (phase: RoundPhase, freeSpinsLeft: number | null = null): RoundState => ({ phase, freeSpinsLeft });

describe('round transitions', () => {
	it('plays a base spin without a bonus', () => {
		const states = run([{ type: 'spin' }, { type: 'stopped' }, { type: 'done' }]);
		expect(phases(states)).toEqual(['spinning', 'showingWin', 'idle']);
		expect(states.every((state) => state.freeSpinsLeft === null)).toBe(true);
	});

	it('shows Big Win as a modal and comes back to the win', () => {
		const states = run([
			{ type: 'spin' },
			{ type: 'stopped' },
			{ type: 'bigWin' },
			{ type: 'closed' },
			{ type: 'done' },
		]);
		expect(phases(states)).toEqual(['spinning', 'showingWin', 'bigWin', 'showingWin', 'idle']);
		expect(states.map(showsModal)).toEqual([false, false, true, false, false]);
	});

	it('runs free spins with a retrigger and leaves the bonus', () => {
		const states = run([
			{ type: 'spin' },
			{ type: 'stopped' },
			{ type: 'bonus', spins: 10 },
			{ type: 'closed' },
			{ type: 'freeSpin', left: 9 },
			{ type: 'stopped' },
			{ type: 'retrigger', left: 19 },
			{ type: 'freeSpin', left: 18 },
			{ type: 'stopped' },
			{ type: 'bigWin' },
			{ type: 'closed' },
			{ type: 'totalWin' },
			{ type: 'closed' },
			{ type: 'done' },
		]);
		expect(states.map(({ phase, freeSpinsLeft }) => [phase, freeSpinsLeft])).toEqual([
			['spinning', null],
			['showingWin', null],
			['bonusIntro', 10],
			['freeSpins', 10],
			['spinning', 9],
			['showingWin', 9],
			['showingWin', 19],
			['spinning', 18],
			['showingWin', 18],
			['bigWin', 18],
			['showingWin', 18],
			['totalWin', 18],
			['bonusOutro', null],
			['idle', null],
		]);
	});

	it('opens and cancels the Buy dialog', () => {
		expect(phases(run([{ type: 'openBuy' }, { type: 'cancelBuy' }]))).toEqual(['buyDialog', 'idle']);
	});

	it('starts the bought bonus from the Buy dialog', () => {
		const [, bought] = run([{ type: 'openBuy' }, { type: 'bonus', spins: 10 }]);
		expect(bought).toEqual(at('bonusIntro', 10));
	});

	it.each<[string, RoundState, RoundEvent]>([
		['a second spin while the reels turn', at('spinning'), { type: 'spin' }],
		['Buy during a spin', at('spinning'), { type: 'openBuy' }],
		['Buy while a win is shown', at('showingWin'), { type: 'openBuy' }],
		['Buy during free spins', at('freeSpins', 5), { type: 'openBuy' }],
		['a spin with the Buy dialog open', at('buyDialog'), { type: 'spin' }],
		['the end of the round in the middle of the bonus', at('showingWin', 3), { type: 'done' }],
		['a free spin outside the bonus', at('showingWin'), { type: 'freeSpin', left: 1 }],
		['a retrigger outside the bonus', at('showingWin'), { type: 'retrigger', left: 5 }],
		['Total Win outside the bonus', at('showingWin'), { type: 'totalWin' }],
		['a new bonus inside the bonus', at('showingWin', 2), { type: 'bonus', spins: 10 }],
		['the end of the round while Big Win is open', at('bigWin'), { type: 'done' }],
		['closing a modal when none is open', at('showingWin'), { type: 'closed' }],
		['a stop when nothing spins', at('idle'), { type: 'stopped' }],
	])('rejects %s', (_, state, event) => {
		expect(transition(state, event)).toBeNull();
	});

	it('resets to idle from any phase', () => {
		expect(transition(at('freeSpins', 4), { type: 'reset' })).toEqual(IDLE);
		expect(transition(at('bigWin'), { type: 'reset' })).toEqual(IDLE);
	});

	it('counts only idle and the Buy dialog as not playing', () => {
		expect(isPlaying(at('idle'))).toBe(false);
		expect(isPlaying(at('buyDialog'))).toBe(false);
		expect(isPlaying(at('spinning'))).toBe(true);
		expect(isPlaying(at('bonusOutro'))).toBe(true);
	});

	it('reaches every phase and can always get back to idle without a reset', () => {
		const events: RoundEvent[] = [
			{ type: 'spin' },
			{ type: 'openBuy' },
			{ type: 'cancelBuy' },
			{ type: 'stopped' },
			{ type: 'bigWin' },
			{ type: 'closed' },
			{ type: 'bonus', spins: 10 },
			{ type: 'freeSpin', left: 1 },
			{ type: 'retrigger', left: 2 },
			{ type: 'totalWin' },
			{ type: 'done' },
		];
		const key = (state: RoundState) => `${state.phase}:${state.freeSpinsLeft}`;
		const edges = new Map<string, RoundState[]>();
		const queue = [IDLE];
		while (queue.length > 0) {
			const state = queue.shift() ?? IDLE;
			if (edges.has(key(state))) continue;
			const next = events.flatMap((event) => transition(state, event) ?? []);
			edges.set(key(state), next);
			queue.push(...next);
		}

		const reached = new Set([...edges.keys()].map((name) => name.split(':')[0]));
		expect([...reached].sort()).toEqual(
			[
				'idle',
				'buyDialog',
				'spinning',
				'showingWin',
				'bigWin',
				'bonusIntro',
				'freeSpins',
				'totalWin',
				'bonusOutro',
			].sort(),
		);

		for (const start of edges.keys()) {
			const seen = new Set([start]);
			const stack = [start];
			while (stack.length > 0) {
				for (const next of edges.get(stack.pop() ?? '') ?? []) {
					if (!seen.has(key(next))) {
						seen.add(key(next));
						stack.push(key(next));
					}
				}
			}
			expect(seen.has(key(IDLE)), start).toBe(true);
		}
	});
});

describe('createRound', () => {
	it('reports every change and throws on a move the table does not allow', () => {
		const onChange = vi.fn();
		const round = createRound(onChange);
		expect(round.can({ type: 'stopped' })).toBe(false);
		round.send({ type: 'spin' });
		expect(round.state).toEqual(at('spinning'));
		expect(onChange).toHaveBeenLastCalledWith(at('spinning'));
		expect(() => round.send({ type: 'openBuy' })).toThrow('"openBuy" is not allowed in "spinning"');
		expect(round.state).toEqual(at('spinning'));
		expect(onChange).toHaveBeenCalledTimes(1);
	});
});
