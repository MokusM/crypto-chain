import { BlurFilter, Container, Text, type TextStyleOptions } from 'pixi.js';
import gsap from 'gsap';
import { DIGITAL_FONT, FREE_SPINS_COUNTER, LABEL_FONT } from '../constants/layout';
import { createLayer } from './createLayer';

const LIT: TextStyleOptions = { fill: '#a6ffae', stroke: { color: '#0a4320', width: 2 } };
const GLOW = { color: '#b5ffbc', alpha: 1, blur: 7 };

class GlowText extends Container {
	private readonly texts: Text[];

	constructor(style: TextStyleOptions) {
		super();
		const glow = new Text({ text: '', anchor: 0.5, style: { ...style, fill: GLOW.color, stroke: undefined } });
		glow.alpha = GLOW.alpha;
		glow.filters = [new BlurFilter({ strength: GLOW.blur, quality: 4 })];
		this.texts = [glow, new Text({ text: '', anchor: 0.5, style: { ...style, ...LIT } })];
		this.addChild(...this.texts);
	}

	set text(value: string) {
		for (const text of this.texts) text.text = value;
	}
}

export class FreeSpinsCounter extends Container {
	private readonly cells: GlowText[];
	private readonly digits = new Container({ label: 'digits' });

	constructor() {
		super({ label: 'free-spins-counter', alpha: 0, visible: false });
		const { plate, label, digits } = FREE_SPINS_COUNTER;

		const caption = new GlowText({ fontFamily: LABEL_FONT, fontSize: label.fontSize });
		caption.text = 'FREE SPINS';
		caption.position.set(label.x, label.y);

		this.cells = Array.from({ length: digits.cells }, (_, index) => {
			const cell = new GlowText({ fontFamily: DIGITAL_FONT, fontWeight: '700', fontSize: digits.fontSize });
			cell.position.set(digits.right - (digits.cells - 1 - index) * digits.pitch, digits.y);
			return cell;
		});
		this.digits.addChild(...this.cells);
		this.digits.pivot.set(digits.right - ((digits.cells - 1) * digits.pitch) / 2, digits.y);
		this.digits.position.copyFrom(this.digits.pivot);

		this.addChild(createLayer(plate), caption, this.digits);
	}

	fit(left: number, right: number) {
		const { board } = FREE_SPINS_COUNTER;
		const scale = Math.min(1, (right - Math.max(left, board.x)) / board.width);
		const centerX = board.x + board.width / 2;
		const centerY = board.y + board.height / 2;
		this.pivot.set(centerX, centerY);
		this.scale.set(scale);
		this.position.set(Math.max(board.x, left) + (board.width * scale) / 2, centerY);
	}

	set(value: number) {
		const text = String(Math.max(value, 0)).padStart(this.cells.length, ' ').slice(-this.cells.length);
		this.cells.forEach((cell, index) => {
			cell.text = text[index].trim();
		});
	}

	pulse() {
		gsap.fromTo(this.digits.scale, { x: 1.15, y: 1.15 }, { x: 1, y: 1, duration: 0.4, ease: 'back.out(3)' });
	}

	show(visible: boolean) {
		this.visible = true;
		return gsap.to(this, {
			alpha: visible ? 1 : 0,
			duration: 0.35,
			overwrite: true,
			onComplete: () => {
				this.visible = visible;
			},
		});
	}
}
