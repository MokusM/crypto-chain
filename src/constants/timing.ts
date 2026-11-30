export interface SpinTiming {
	windup: number;
	duration: number;
	stagger: number;
	speed: number;
	bounce: number;
	land: number;
	blur: number;
}

export const NORMAL_SPIN: SpinTiming = {
	windup: 0.14,
	duration: 0.55,
	stagger: 0.16,
	speed: 22,
	bounce: 0.12,
	land: 0.22,
	blur: 10,
};

export const TURBO_SPIN: SpinTiming = {
	windup: 0.08,
	duration: 0.22,
	stagger: 0.06,
	speed: 32,
	bounce: 0.08,
	land: 0.14,
	blur: 12,
};

export const CALM_SPIN: SpinTiming = {
	windup: 0,
	duration: 0.2,
	stagger: 0.05,
	speed: 10,
	bounce: 0,
	land: 0.12,
	blur: 0,
};

export const WIN_COUNT_DURATION = 0.8;

export const MODAL_TIMING = { appear: 0.3, close: 0.3, countUp: 1.6, hold: 3.5, freeSpinsHold: 2.5 };
