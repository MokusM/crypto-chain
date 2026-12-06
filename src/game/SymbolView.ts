import { Container, Rectangle, Sprite, Texture } from 'pixi.js';
import { Spine } from '@esotericsoftware/spine-pixi-v8';
import gsap from 'gsap';
import { REELS } from '../constants/layout';
import type { SymbolId } from '../constants/symbols';
import { atlasKey, pictureKey, skeletonKey } from './assets';

export class SymbolView extends Container {
	id: SymbolId;
	private readonly picture: Sprite;
	private readonly animations = new Map<SymbolId, Spine>();
	private animation: Spine;

	constructor(id: SymbolId) {
		super({ label: 'symbol' });
		this.id = id;
		this.picture = new Sprite({ anchor: 0.5 });
		this.scale.set(REELS.symbolScale);
		this.hitArea = new Rectangle(-REELS.cellWidth / 2, -REELS.cellHeight / 2, REELS.cellWidth, REELS.cellHeight);
		this.animation = this.animationFor(id);
		this.addChild(this.picture);
		this.setSymbol(id);
	}

	setSymbol(id: SymbolId) {
		this.id = id;
		this.label = id;
		this.picture.texture = Texture.from(pictureKey(id));
		this.removeChild(this.animation);
		this.animation = this.animationFor(id);
		this.addChild(this.animation);
		this.rest();
	}

	playWin() {
		return this.play('win');
	}

	playLanding() {
		if (!this.has('landing')) return Promise.resolve();
		return this.play('landing');
	}

	dim(dimmed: boolean) {
		gsap.to(this, { alpha: dimmed ? 0.35 : 1, duration: 0.25, overwrite: true });
	}

	private animationFor(id: SymbolId) {
		let animation = this.animations.get(id);
		if (!animation) {
			animation = Spine.from({ skeleton: skeletonKey(id), atlas: atlasKey(id) });
			this.animations.set(id, animation);
		}
		return animation;
	}

	private has(name: string) {
		return Boolean(this.animation.skeleton.data.findAnimation(name));
	}

	private play(name: string) {
		return new Promise<void>((resolve) => {
			this.picture.visible = false;
			this.animation.visible = true;
			const entry = this.animation.state.setAnimation(0, name, false);
			entry.listener = {
				complete: () => {
					this.rest();
					resolve();
				},
			};
		});
	}

	private rest() {
		if (this.has('idle')) {
			this.picture.visible = false;
			this.animation.visible = true;
			this.animation.state.setAnimation(0, 'idle', true);
			return;
		}
		this.animation.state.clearTracks();
		this.animation.skeleton.setToSetupPose();
		this.animation.visible = false;
		this.picture.visible = true;
	}
}
