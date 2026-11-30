import type { Layer } from './layout';

export type Motion = 'glow' | 'float' | 'title';

export interface ModalPiece extends Layer {
	motion?: Motion;
	rotation?: number;
}

export type ValueLook = 'digital' | 'gold' | 'cyan';

export interface Placement {
	x: number;
	y: number;
	scale: number;
}

export interface ModalSpec {
	label: string;
	mobile: Placement;
	layers: (ModalPiece | 'value')[];
	value: { x: number; y: number; fontSize: number; maxWidth: number; look: ValueLook };
}

const piece = (name: string, x: number, y: number, width: number, height: number, motion?: Motion): ModalPiece => ({
	key: `modal-${name}`,
	src: `images/modals/${name}.webp`,
	x,
	y,
	width,
	height,
	motion,
});

export const MODAL_SHADE = { color: 0x0b0c0b, alpha: 0.8 };

export const DESKTOP_MODAL_FRAME = { width: 1920, height: 940 };

export const MOBILE_MODAL_FRAME = { width: 780, height: 1220 };

export const FREE_SPINS_MODAL: ModalSpec = {
	label: 'free-spins-modal',
	mobile: { x: -570, y: 126, scale: 1 },
	layers: [
		piece('shine-green', 147, 158, 1626, 625, 'glow'),
		piece('free-spins-coins', 412, 87, 1096, 743, 'float'),
		piece('plate', 508, 161, 904, 721),
		piece('free-spins-title', 647, 147, 626, 538, 'title'),
		'value',
	],
	value: { x: 960, y: 712, fontSize: 68, maxWidth: 220, look: 'digital' },
};

export const TOTAL_WIN_MODAL: ModalSpec = {
	label: 'total-win-modal',
	mobile: { x: -420, y: 234.4, scale: 0.8436 },
	layers: [
		piece('shine-gold', 147, 157, 1626, 625, 'glow'),
		piece('total-win-particles', 505, 52, 844, 767, 'glow'),
		piece('total-win-circuit', 616, 130, 759, 593),
		piece('total-win-circuit-bottom', 773, 744, 380, 78),
		piece('total-win-coins', 433, 52, 1054, 790, 'float'),
		piece('total-win-solana-1', 1155, 126, 179, 186, 'float'),
		piece('total-win-solana-2', 1253, 405, 215, 213, 'float'),
		piece('total-win-solana-3', 468, 449, 206, 214, 'float'),
		piece('total-win-solana-4', 554, 200, 169, 172, 'float'),
		piece('total-win-title', 611, 142, 698, 541, 'title'),
		piece('total-win-amount', 603, 598, 715, 267),
		'value',
	],
	value: { x: 960, y: 698, fontSize: 70, maxWidth: 540, look: 'gold' },
};

export const BIG_WIN_MODAL: ModalSpec = {
	label: 'big-win-modal',
	mobile: { x: -419.2, y: 213.6, scale: 0.8433 },
	layers: [
		piece('big-win-stream', 109, -290, 1701, 1653, 'glow'),
		piece('big-win-solana', 1161, 335, 268, 270, 'float'),
		piece('big-win-bitcoin', 510, 208, 253, 257, 'float'),
		piece('big-win-coins', 511, 32, 898, 721, 'float'),
		piece('big-win-amount', 603, 598, 715, 267),
		'value',
		piece('big-win-title', 683, 150, 555, 478, 'title'),
	],
	value: { x: 960, y: 698, fontSize: 70, maxWidth: 540, look: 'cyan' },
};

export const BUY_MODAL = {
	mobile: {
		panel: { x: -570, y: 186, scale: 1 },
		actions: { x: -391, y: 320.4, scale: 0.826 },
	},
	shine: piece('shine-green', 147, 78, 1626, 625),
	plate: { ...piece('plate', 508, 1, 904, 721), rotation: 180 },
	title: piece('buy-title', 798, 231, 325, 349),
	field: piece('buy-field', 721, 578, 478, 125),
	spins: { x: 960, y: 162, fontSize: 68 },
	price: { x: 960, y: 642, fontSize: 52 },
	note: { x: 960, y: 884 },
	confirm: {
		button: { x: 608, y: 726, width: 331, height: 126 },
		image: piece('button-confirm', -27, -40, 385, 212),
		icon: { x: 137, y: 36, width: 56, height: 52 },
	},
	cancel: {
		button: { x: 980, y: 729, width: 331, height: 123 },
		image: piece('button-cancel', -27, -330, 385, 563),
		icon: { x: 139, y: 30, width: 61, height: 58 },
	},
};

export const MODAL_LAYERS: ModalPiece[] = [
	...[FREE_SPINS_MODAL, TOTAL_WIN_MODAL, BIG_WIN_MODAL].flatMap((spec) =>
		spec.layers.filter((layer): layer is ModalPiece => layer !== 'value'),
	),
	BUY_MODAL.title,
	BUY_MODAL.field,
	BUY_MODAL.confirm.image,
	BUY_MODAL.cancel.image,
];
