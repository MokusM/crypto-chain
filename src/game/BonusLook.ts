import { Color, ColorMatrixFilter, Container, Graphics } from 'pixi.js';
import gsap from 'gsap';
import { BONUS_GAIN, BONUS_TINT, DESIGN } from '../constants/layout';

export class BonusLook {
	private readonly filter = new ColorMatrixFilter();
	private readonly flash: Graphics;

	constructor(backdrop: Container) {
		const [r, g, b] = new Color(BONUS_TINT).toArray().map((channel) => channel * BONUS_GAIN);
		this.filter.matrix = [
			0.3 * r,
			0.59 * r,
			0.11 * r,
			0,
			0,
			0.3 * g,
			0.59 * g,
			0.11 * g,
			0,
			0,
			0.3 * b,
			0.59 * b,
			0.11 * b,
			0,
			0,
			0,
			0,
			0,
			1,
			0,
		];
		this.filter.alpha = 0;
		backdrop.filters = [this.filter];
		this.flash = new Graphics()
			.rect(-DESIGN.width, -DESIGN.height, DESIGN.width * 3, DESIGN.height * 3)
			.fill({ color: 0xffffff });
		this.flash.alpha = 0;
		this.flash.eventMode = 'none';
	}

	get overlay() {
		return this.flash;
	}

	set(bonus: boolean) {
		return new Promise<void>((resolve) => {
			gsap.timeline({ onComplete: resolve })
				.to(this.flash, { alpha: 0.75, duration: 0.25, ease: 'power2.in' })
				.set(this.filter, { alpha: bonus ? 0.9 : 0 })
				.to(this.flash, { alpha: 0, duration: 0.6, ease: 'power2.out' });
		});
	}
}
