import {
	BONUS_LAYERS,
	BONUS_LOGO,
	DESIGN,
	FREE_SPINS_COUNTER,
	HUD,
	LAYERS,
	LOGO,
	REELS,
	ROOM,
	SAFE_AREA,
	WIN_COUNTER,
	type Layer,
} from './layout';

export type SceneMode = 'desktop' | 'mobile';

export interface Box {
	x: number;
	y: number;
	width: number;
	height: number;
}

export interface CounterSpec {
	plate: Layer;
	board?: Box;
	label: { x: number; y: number; fontSize: number };
	digits: { right: number; pitch: number; y: number; cells: number; fontSize: number };
}

export type BackdropItem = Layer | 'room-light' | 'buy-button';

export interface SceneSpec {
	mode: SceneMode;
	design: { width: number; height: number };
	safe: { width: number; height: number };
	anchor: 'center' | 'bottom';
	extendTop: boolean;
	backdrop: BackdropItem[];
	bonus: Layer[];
	front: Layer[];
	bonusFront: Layer[];
	buyButton: Box | null;
	reels: { x: number; y: number; scale: number };
	winCounter: { x: number; y: number; fontSize: number };
	counter: CounterSpec;
	hud: { y: number; height: number };
}

export const DESKTOP_SCENE: SceneSpec = {
	mode: 'desktop',
	design: DESIGN,
	safe: SAFE_AREA,
	anchor: 'center',
	extendTop: false,
	backdrop: [ROOM, 'room-light', ...LAYERS, 'buy-button'],
	bonus: BONUS_LAYERS,
	front: [LOGO],
	bonusFront: [BONUS_LOGO],
	buyButton: null,
	reels: { x: REELS.centerX, y: REELS.centerY, scale: 1 },
	winCounter: { x: WIN_COUNTER.x, y: WIN_COUNTER.y, fontSize: WIN_COUNTER.fontSize },
	counter: FREE_SPINS_COUNTER,
	hud: HUD,
};

const mobile = (name: string, x: number, y: number, width: number, height: number): Layer => ({
	key: `mobile-${name}`,
	src: `images/mobile/${name}.webp`,
	x,
	y,
	width,
	height,
});

const shared = (key: string, src: string, x: number, y: number, width: number, height: number): Layer => ({
	key,
	src,
	x,
	y,
	width,
	height,
});

const MOBILE_LOGO = shared('logo', 'images/logo.webp', 230, 180, 320, 179);

export const MOBILE_SCENE: SceneSpec = {
	mode: 'mobile',
	design: { width: 780, height: 1416 },
	safe: { width: 760, height: 1216 },
	anchor: 'bottom',
	extendTop: true,
	backdrop: [
		mobile('room', 0, 0, 780, 1416),
		mobile('monitor-leg', 182, 812, 417, 192),
		mobile('headphones', -74, 811, 271, 286),
		mobile('bull', 585, 810, 189, 224),
		mobile('keyboard', -258, 893, 902, 477),
		shared('frame-screen', 'images/frame-screen.webp', -4.11, 293.15, 791.7, 525.52),
		shared('frame', 'images/frame.webp', -64, 234, 910, 656.72),
		'buy-button',
	],
	bonus: [
		mobile('bonus-background', 0, 0, 780, 1416),
		shared('bonus-screen', 'images/bonus/screen.webp', -1.4, 305.44, 781.04, 498.47),
		shared('bonus-frame', 'images/bonus/frame.webp', -87, 221.35, 953, 666.65),
	],
	front: [MOBILE_LOGO],
	bonusFront: [MOBILE_LOGO],
	buyButton: { x: 150.84, y: 781, width: 204.74, height: 253.11 },
	reels: { x: 392.6, y: 559.8, scale: 0.7563 },
	winCounter: { x: 31, y: 301.6, fontSize: 40.8 },
	counter: {
		plate: mobile('bonus-counter', -5, 789, 377, 323),
		label: { x: 169.9, y: 903, fontSize: 17.5 },
		digits: { right: 227.6, pitch: 37.67, y: 969.5, cells: 4, fontSize: 51.7 },
	},
	hud: { y: 1112, height: 304 },
};

export const SCENES: Record<SceneMode, SceneSpec> = { desktop: DESKTOP_SCENE, mobile: MOBILE_SCENE };

export const sceneFor = (width: number, height: number): SceneSpec => (width < height ? MOBILE_SCENE : DESKTOP_SCENE);
