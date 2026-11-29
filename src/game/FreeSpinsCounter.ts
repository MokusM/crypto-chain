import { Container, Graphics, Text } from 'pixi.js';
import gsap from 'gsap';
import { DIGITAL_FONT, FREE_SPINS_COUNTER, LABEL_FONT } from '../constants/layout';

const GLOW = { color: '#39ff6a', alpha: 0.9, blur: 8, distance: 0, angle: 0 };

export class FreeSpinsCounter extends Container {
	private readonly digits: Text;

	constructor() {
		super({ label: 'free-spins-counter', alpha: 0, visible: false });
		const { board, screen, label, digits } = FREE_SPINS_COUNTER;

		const plate = new Graphics()
			.roundRect(board.x, board.y, board.width, board.height, 18)
			.fill(0x0d4a1f)
			.stroke({ color: 0x3fd46a, width: 3 })
			.roundRect(screen.x, screen.y, screen.width, screen.height, 8)
			.fill(0x031a0a)
			.stroke({ color: 0x1f8a3f, width: 3 });

		const caption = new Text({
			text: 'FREE SPINS',
			anchor: 0.5,
			style: { fontFamily: LABEL_FONT, fontSize: label.fontSize, fill: '#c8ffd2', dropShadow: GLOW },
		});
		caption.position.set(label.x, label.y);

		const style = { fontFamily: DIGITAL_FONT, fontWeight: '700' as const, fontSize: digits.fontSize };
		const ghost = new Text({ text: '888', anchor: { x: 1, y: 0.5 }, style: { ...style, fill: '#0f3d1c' } });
		ghost.position.set(digits.x, digits.y);

		this.digits = new Text({
			text: '0',
			anchor: { x: 1, y: 0.5 },
			style: { ...style, fill: '#9dffb0', dropShadow: GLOW },
		});
		this.digits.position.set(digits.x, digits.y);

		this.addChild(plate, caption, ghost, this.digits);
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
		this.digits.text = String(Math.max(value, 0));
	}

	pulse() {
		gsap.fromTo(this.digits.scale, { x: 1.25, y: 1.25 }, { x: 1, y: 1, duration: 0.4, ease: 'back.out(3)' });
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
