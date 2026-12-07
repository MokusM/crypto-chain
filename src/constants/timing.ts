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

export const MODAL_MOTION = {
	pop: { from: 0.85, duration: 0.5, ease: 'back.out(1.6)' },
	glow: { alpha: 0.65, duration: 1.4, grow: 1.04, growDuration: 2.2 },
	float: { lift: [6, 12], tilt: 0.04, duration: [1.6, 2.4], delay: 0.6 },
	title: { from: 0.3, duration: 0.55, ease: 'back.out(2.2)', delay: 0.1, grow: 1.03, growDuration: 1.1 },
} as const;

export const REEL_BLUR = { quality: 2, rampIn: 0.1 };

export const SYMBOL_DIM = { alpha: 0.35, duration: 0.25 };

export const BONUS_FLASH = { alpha: 0.75, in: 0.25, out: 0.6 };

export const FREE_SPINS_COUNTER_MOTION = { pulse: 1.15, pulseDuration: 0.4, pulseEase: 'back.out(3)', fade: 0.35 };
