import { Container, Rectangle, Sprite, Texture } from 'pixi.js';
import { Spine } from '@esotericsoftware/spine-pixi-v8';
import gsap from 'gsap';
import { REELS } from '../constants/layout';
import type { SymbolId } from '../constants/symbols';
import { SYMBOL_DIM } from '../constants/timing';
import { atlasKey, pictureKey, skeletonKey } from './assets';

const idle = new Map<SymbolId, Spine[]>();
const animationNames = new Map<SymbolId, Set<string>>();

const acquire = (id: SymbolId) => {
	const animation =
		idle.get(id)?.pop() ?? Spine.from({ skeleton: skeletonKey(id), atlas: atlasKey(id), autoUpdate: false });
	if (!animationNames.has(id)) {
		animationNames.set(id, new Set(animation.skeleton.data.animations.map(({ name }) => name)));
	}
	animation.autoUpdate = true;
	return animation;
};

const release = (id: SymbolId, animation: Spine) => {
	animation.autoUpdate = false;
	animation.state.clearTracks();
	animation.skeleton.setToSetupPose();
	animation.removeFromParent();
	const free = idle.get(id) ?? [];
	free.push(animation);
	idle.set(id, free);
};

const hasAnimation = (id: SymbolId, name: string) => {
	if (!animationNames.has(id)) release(id, acquire(id));
	return animationNames.get(id)?.has(name) ?? false;
};

export class SymbolView extends Container {
	id: SymbolId;
	private readonly picture: Sprite;
	private animation: Spine | null = null;

	constructor(id: SymbolId) {
		super({ label: 'symbol' });
		this.id = id;
		this.picture = new Sprite({ anchor: 0.5 });
		this.scale.set(REELS.symbolScale);
		this.hitArea = new Rectangle(-REELS.cellWidth / 2, -REELS.cellHeight / 2, REELS.cellWidth, REELS.cellHeight);
		this.addChild(this.picture);
		this.setSymbol(id);
	}

	setSymbol(id: SymbolId) {
		this.dropAnimation();
		this.id = id;
		this.label = id;
		this.picture.texture = Texture.from(pictureKey(id));
		this.rest();
	}

	playWin() {
		return this.play('win');
	}

	playLanding() {
		if (!hasAnimation(this.id, 'landing')) return Promise.resolve();
		return this.play('landing');
	}

	dim(dimmed: boolean) {
		gsap.to(this, { alpha: dimmed ? SYMBOL_DIM.alpha : 1, duration: SYMBOL_DIM.duration, overwrite: true });
	}

	private show() {
		if (!this.animation) {
			this.animation = acquire(this.id);
			this.addChild(this.animation);
		}
		this.picture.visible = false;
		return this.animation;
	}

	private dropAnimation() {
		if (this.animation) release(this.id, this.animation);
		this.animation = null;
		this.picture.visible = true;
	}

	private play(name: string) {
		return new Promise<void>((resolve) => {
			const animation = this.show();
			const entry = animation.state.setAnimation(0, name, false);
			animation.update(0);
			entry.listener = {
				complete: () => {
					this.rest();
					resolve();
				},
			};
		});
	}

	private rest() {
		if (hasAnimation(this.id, 'idle')) this.show().state.setAnimation(0, 'idle', true);
		else this.dropAnimation();
	}
}
