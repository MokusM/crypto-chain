import { Container, FillGradient, Graphics, Sprite, Text, type TextStyleOptions } from 'pixi.js';
import gsap from 'gsap';
import { DESIGN, DIGITAL_FONT } from '../constants/layout';
import { MODAL_SHADE, type ModalPiece, type ModalSpec, type Placement, type ValueLook } from '../constants/modals';
import { MODAL_MOTION, MODAL_TIMING } from '../constants/timing';

const GLOW = { alpha: 0.75, blur: 22, distance: 3, angle: Math.PI / 2 };

const LOOKS: Record<ValueLook, TextStyleOptions> = {
	digital: {
		fontFamily: DIGITAL_FONT,
		fontWeight: '700',
		fill: '#a6ffae',
		stroke: { color: '#0a4320', width: 2 },
		dropShadow: { color: '#b5ffbc', alpha: 1, blur: 10, distance: 0, angle: 0 },
		padding: 16,
	},
	gold: {
		fontFamily: 'Fredoka Variable',
		fontWeight: '700',
		letterSpacing: -0.7,
		fill: new FillGradient({
			type: 'linear',
			start: { x: 0, y: 0 },
			end: { x: 0, y: 1 },
			colorStops: [
				{ offset: 0.4, color: '#ffe200' },
				{ offset: 1, color: '#ff5e00' },
			],
			textureSpace: 'local',
		}),
		stroke: { color: '#a76601', width: 4, join: 'round' },
		dropShadow: { ...GLOW, color: '#fffc01' },
		padding: 32,
	},
	cyan: {
		fontFamily: 'Fredoka Variable',
		fontWeight: '700',
		letterSpacing: -0.7,
		fill: '#03e7ff',
		stroke: { color: '#003681', width: 4, join: 'round' },
		dropShadow: { ...GLOW, color: '#01e2ff' },
		padding: 32,
	},
};

export interface ModalContent {
	value: number;
	format: (value: number) => string;
	countUp?: boolean;
	hold?: number;
}

interface Moving {
	sprite: Sprite;
	piece: ModalPiece;
}

const SHADE_COVER = 20000;

const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

export class Modal extends Container {
	private readonly frame = new Container({ label: 'frame' });
	private readonly content = new Container();
	private readonly value = new Container({ label: 'value' });
	private readonly main: Text;
	private readonly moving: Moving[] = [];
	private loops: gsap.core.Animation[] = [];
	private closeNow: (() => void) | null = null;

	constructor(readonly spec: ModalSpec) {
		super({ label: spec.label, visible: false, alpha: 0 });
		const shade = new Graphics()
			.rect(-SHADE_COVER, -SHADE_COVER, SHADE_COVER * 2, SHADE_COVER * 2)
			.fill({ color: MODAL_SHADE.color, alpha: MODAL_SHADE.alpha });

		this.main = new Text({
			text: '',
			anchor: 0.5,
			style: { ...LOOKS[spec.value.look], fontSize: spec.value.fontSize },
		});
		this.value.addChild(this.main);
		this.value.position.set(spec.value.x, spec.value.y);

		for (const layer of spec.layers) {
			if (layer === 'value') {
				this.content.addChild(this.value);
				continue;
			}
			const sprite = Sprite.from(layer.key);
			sprite.label = layer.key;
			sprite.anchor.set(0.5);
			sprite.width = layer.width;
			sprite.height = layer.height;
			this.content.addChild(sprite);
			this.moving.push({ sprite, piece: layer });
		}

		const center = { x: spec.value.x, y: DESIGN.height / 2 };
		this.content.pivot.set(center.x, center.y);
		this.content.position.set(center.x, center.y);
		this.frame.addChild(this.content);
		this.addChild(shade, this.frame);
		this.eventMode = 'static';
		this.cursor = 'pointer';
		this.reset();
	}

	place({ x, y, scale }: Placement) {
		this.frame.position.set(x, y);
		this.frame.scale.set(scale);
	}

	private reset() {
		for (const loop of this.loops) loop.kill();
		this.loops = [];
		for (const { sprite, piece } of this.moving) {
			sprite.position.set(piece.x + piece.width / 2, piece.y + piece.height / 2);
			sprite.width = piece.width;
			sprite.height = piece.height;
			sprite.rotation = 0;
			sprite.alpha = 1;
		}
	}

	private animate() {
		if (calm.matches) return;
		const { glow, float, title } = MODAL_MOTION;
		for (const { sprite, piece } of this.moving) {
			const { x, y } = sprite.scale;
			if (piece.motion === 'glow') {
				this.loops.push(
					gsap.fromTo(
						sprite,
						{ alpha: glow.alpha },
						{ alpha: 1, duration: glow.duration, ease: 'sine.inOut', yoyo: true, repeat: -1 },
					),
					gsap.to(sprite.scale, {
						x: x * glow.grow,
						y: y * glow.grow,
						duration: glow.growDuration,
						ease: 'sine.inOut',
						yoyo: true,
						repeat: -1,
					}),
				);
			}
			if (piece.motion === 'float') {
				this.loops.push(
					gsap.to(sprite, {
						y: sprite.y - gsap.utils.random(...float.lift),
						rotation: gsap.utils.random(-float.tilt, float.tilt),
						duration: gsap.utils.random(...float.duration),
						delay: gsap.utils.random(0, float.delay),
						ease: 'sine.inOut',
						yoyo: true,
						repeat: -1,
					}),
				);
			}
			if (piece.motion === 'title') {
				this.loops.push(
					gsap
						.timeline()
						.fromTo(
							sprite.scale,
							{ x: x * title.from, y: y * title.from },
							{ x, y, duration: title.duration, ease: title.ease, delay: title.delay },
						)
						.to(sprite.scale, {
							x: x * title.grow,
							y: y * title.grow,
							duration: title.growDuration,
							ease: 'sine.inOut',
							yoyo: true,
							repeat: -1,
						}),
				);
			}
		}
	}

	private write(text: string) {
		this.main.text = text;
		this.value.scale.set(Math.min(1, this.spec.value.maxWidth / this.main.width));
	}

	close() {
		this.closeNow?.();
	}

	show({ value, format, countUp = false, hold = MODAL_TIMING.hold }: ModalContent) {
		const counter = { value: countUp ? 0 : value };
		this.write(format(counter.value));
		this.reset();
		this.visible = true;
		this.animate();

		return new Promise<void>((resolve) => {
			const timeline = gsap.timeline();
			let closed = false;
			const close = () => {
				if (closed) return;
				closed = true;
				this.off('pointertap', close);
				this.closeNow = null;
				timeline.kill();
				this.write(format(value));
				gsap.to(this, {
					alpha: 0,
					duration: MODAL_TIMING.close,
					onComplete: () => {
						this.visible = false;
						this.reset();
						resolve();
					},
				});
			};

			timeline
				.to(this, { alpha: 1, duration: MODAL_TIMING.appear })
				.fromTo(
					this.content.scale,
					{ x: calm.matches ? 1 : MODAL_MOTION.pop.from, y: calm.matches ? 1 : MODAL_MOTION.pop.from },
					{ x: 1, y: 1, duration: MODAL_MOTION.pop.duration, ease: MODAL_MOTION.pop.ease },
					'<',
				)
				.to(counter, {
					value,
					duration: countUp ? MODAL_TIMING.countUp : 0,
					ease: 'power1.out',
					onUpdate: () => this.write(format(counter.value)),
				})
				.call(close, [], `+=${hold}`);

			this.closeNow = close;
			this.once('pointertap', close);
		});
	}
}
