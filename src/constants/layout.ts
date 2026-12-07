export interface Layer {
	key: string;
	src: string;
	x: number;
	y: number;
	width: number;
	height: number;
}

export const DESIGN = { width: 1932, height: 940 };

export const SAFE_AREA = { width: 1240, height: 940 };

export const ROOM: Layer = { key: 'room', src: 'images/room.webp', x: 0, y: 0, width: 1932, height: 940 };

export const ROOM_ANIMATION = { x: 966, y: 470 };

export const LAYERS: Layer[] = [
	{ key: 'monitor-leg', src: 'images/monitor-leg.webp', x: 610.3, y: 703.2, width: 675.07, height: 182.5 },
	{ key: 'keyboard', src: 'images/keyboard.webp', x: 123.6, y: 588.4, width: 1648.4, height: 333.6 },
	{ key: 'frame-screen', src: 'images/frame-screen.webp', x: 426, y: 71, width: 1044, height: 693 },
	{ key: 'frame', src: 'images/frame.webp', x: 347, y: -7, width: 1200, height: 866 },
];

export const LOGO: Layer = {
	key: 'logo',
	src: 'images/logo.webp',
	x: 790.86,
	y: -15.06,
	width: 313.99,
	height: 175.64,
};

export const BONUS_LAYERS: Layer[] = [
	{ key: 'bonus-background', src: 'images/bonus/background.webp', x: 0, y: 0, width: 1932, height: 945.88 },
	{ key: 'bonus-screen', src: 'images/bonus/screen.webp', x: 457, y: 100, width: 1031, height: 658 },
	{ key: 'bonus-frame', src: 'images/bonus/frame.webp', x: 344, y: -11, width: 1258, height: 880 },
];

export const BONUS_LOGO: Layer = {
	key: 'logo',
	src: 'images/logo.webp',
	x: 811.04,
	y: -14.98,
	width: 322,
	height: 180.12,
};

export const HUD = { y: 780 };

export const WIN_COUNTER = { x: 476, y: 96, font: 'Fredoka Variable', fontSize: 48 };

export const DIGITAL_FONT = 'DSEG7 Classic';

export const LABEL_FONT = 'DSEG14 Classic';

export const FREE_SPINS_COUNTER = {
	plate: {
		key: 'bonus-counter',
		src: 'images/bonus/counter.webp',
		x: 76.47,
		y: 558.58,
		width: 389.42,
		height: 274.71,
	},
	board: { x: 144, y: 604, width: 228, height: 165 },
	label: { x: 257.5, y: 629, fontSize: 17.5 },
	digits: { right: 315.5, pitch: 37.9, y: 696, cells: 4, fontSize: 52 },
};

export const BUY_BUTTON_SLOT = 'buy-free-spins';

export const BUY_BUTTON_SLOTS = ['buy-free-spins', 'light-buy-free-spins'];

export const EDGE_MARGIN = 24;

export const SIDE_COLUMN_RIGHT = 430;

export const COMPACT_HUD = { below: 520, maxScale: 0.6, fitHeight: 560, edge: 122 };

export const REELS = {
	columns: 5,
	rows: 3,
	centerX: 960,
	centerY: 433,
	cellWidth: 197.25,
	cellHeight: 201,
	symbolScale: 1,
	maskBleed: 20,
};
