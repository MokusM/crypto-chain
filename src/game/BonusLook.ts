import { Container, Graphics } from 'pixi.js';
import gsap from 'gsap';
import { BONUS_LAYERS, DESIGN } from '../constants/layout';
import { createLayer } from './createLayer';

export class BonusLook {
	readonly scene = new Container({ label: 'bonus', visible: false });
	readonly overlay: Graphics;

	constructor(private readonly backdrop: Container) {
		this.scene.addChild(...BONUS_LAYERS.map(createLayer));
		this.overlay = new Graphics()
			.rect(-DESIGN.width, -DESIGN.height, DESIGN.width * 3, DESIGN.height * 3)
			.fill({ color: 0xffffff });
		this.overlay.alpha = 0;
		this.overlay.eventMode = 'none';
	}

	set(bonus: boolean) {
		return new Promise<void>((resolve) => {
			gsap.timeline({ onComplete: resolve })
				.to(this.overlay, { alpha: 0.75, duration: 0.25, ease: 'power2.in' })
				.call(() => {
					this.scene.visible = bonus;
					this.backdrop.visible = !bonus;
				})
				.to(this.overlay, { alpha: 0, duration: 0.6, ease: 'power2.out' });
		});
	}
}
