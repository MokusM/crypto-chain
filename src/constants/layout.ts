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
	{ key: 'logo', src: 'images/logo.webp', x: 790.86, y: -15.06, width: 313.99, height: 175.64 },
];

export const HUD = { y: 780, height: 160 };

export const WIN_COUNTER = { x: 476, y: 96, font: 'Fredoka Variable', fontSize: 48 };

export const DIGITAL_FONT = 'DSEG7 Classic';

export const LABEL_FONT = 'DSEG14 Classic';

export const FREE_SPINS_COUNTER = {
	board: { x: 146, y: 606, width: 212, height: 163 },
	screen: { x: 170, y: 648, width: 167, height: 78 },
	label: { x: 257, y: 629, fontSize: 15 },
	digits: { x: 326, y: 687, fontSize: 50 },
};

export const BUY_BUTTON_SLOT = 'buy-free-spins';

export const BUY_BUTTON_SLOTS = ['buy-free-spins', 'light-buy-free-spins'];

export const BONUS_TINT = 0x6dff8e;

export const BONUS_GAIN = 1.35;

export const EDGE_MARGIN = 24;

export const SIDE_COLUMN_RIGHT = 430;

export const REELS = {
	columns: 5,
	rows: 3,
	centerX: 960,
	centerY: 433,
	cellWidth: 197.25,
	cellHeight: 201,
	symbolScale: 1,
};
