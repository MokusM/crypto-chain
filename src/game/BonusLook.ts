import { Graphics } from 'pixi.js';
import gsap from 'gsap';
import { BONUS_FLASH } from '../constants/timing';
import type { BuiltScene } from './Scene';

const COVER = 20000;

const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

export class BonusLook {
	readonly overlay: Graphics;
	private bonus = false;
	private scene?: BuiltScene;

	constructor() {
		this.overlay = new Graphics().rect(-COVER, -COVER, COVER * 2, COVER * 2).fill({ color: 0xffffff });
		this.overlay.alpha = 0;
		this.overlay.eventMode = 'none';
	}

	use(scene: BuiltScene) {
		if (this.scene) {
			for (const layer of [this.scene.backdrop, this.scene.bonus, this.scene.front, this.scene.bonusFront])
				layer.visible = false;
		}
		this.scene = scene;
		this.apply();
	}

	set(bonus: boolean) {
		if (calm.matches) {
			this.bonus = bonus;
			this.apply();
			return Promise.resolve();
		}
		return new Promise<void>((resolve) => {
			gsap.timeline({ onComplete: resolve })
				.to(this.overlay, { alpha: BONUS_FLASH.alpha, duration: BONUS_FLASH.in, ease: 'power2.in' })
				.call(() => {
					this.bonus = bonus;
					this.apply();
				})
				.to(this.overlay, { alpha: 0, duration: BONUS_FLASH.out, ease: 'power2.out' });
		});
	}

	private apply() {
		if (!this.scene) return;
		this.scene.backdrop.visible = !this.bonus;
		this.scene.front.visible = !this.bonus;
		this.scene.bonus.visible = this.bonus;
		this.scene.bonusFront.visible = this.bonus;
	}
}
