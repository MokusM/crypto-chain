export const SOUND = {
	master: 0.45,
	spin: { duration: 0.32, from: 350, to: 1800, gain: 0.16 },
	reelStop: { pitch: 150, drop: 55, step: 12, duration: 0.14, gain: 0.5, click: 0.12 },
	scatter: { notes: [1046.5, 1568], duration: 0.5, gain: 0.18 },
	win: { notes: [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568], gap: 0.07, duration: 0.32, gain: 0.14 },
	bigWin: {
		chords: [
			[392, 493.88, 587.33],
			[440, 554.37, 659.25],
			[523.25, 659.25, 783.99, 1046.5],
		],
		step: 0.22,
		hold: 0.9,
		gain: 0.09,
	},
	freeSpins: { from: 220, to: 880, duration: 0.6, notes: [783.99, 987.77, 1174.66, 1567.98], gain: 0.12 },
	click: { pitch: 1800, duration: 0.03, gain: 0.05 },
};
