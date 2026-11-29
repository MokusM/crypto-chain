import { Container, FillGradient, Graphics, Text, type TextStyleOptions } from 'pixi.js';
import gsap from 'gsap';
import { DESIGN } from '../constants/layout';

const gradient = (top: string, bottom: string) =>
	new FillGradient({
		type: 'linear',
		start: { x: 0, y: 0 },
		end: { x: 0, y: 1 },
		colorStops: [
			{ offset: 0, color: top },
			{ offset: 1, color: bottom },
		],
		textureSpace: 'local',
	});

const headline = (fontSize: number, top: string, bottom: string, stroke: string): TextStyleOptions => ({
	fontFamily: 'Fredoka Variable',
	fontWeight: '700',
	fontSize,
	fill: gradient(top, bottom),
	stroke: { color: stroke, width: 8, join: 'round' },
	dropShadow: { color: '#000000', alpha: 0.6, blur: 12, distance: 6, angle: Math.PI / 2 },
	align: 'center',
});

export interface BannerContent {
	title: string;
	value: number;
	format: (value: number) => string;
	countUp?: boolean;
	hold?: number;
}

export class Banner extends Container {
	private readonly title: Text;
	private readonly value: Text;
	private readonly hint: Text;
	private readonly content = new Container();

	constructor() {
		super({ label: 'banner', visible: false, alpha: 0 });
		const shade = new Graphics().rect(-DESIGN.width, -DESIGN.height, DESIGN.width * 3, DESIGN.height * 3).fill({
			color: 0x05010f,
			alpha: 0.72,
		});
		this.title = new Text({ text: '', anchor: 0.5, style: headline(120, '#f6b7ff', '#9b2cff', '#2a0657') });
		this.value = new Text({ text: '', anchor: 0.5, style: headline(96, '#ffe94a', '#ff8a00', '#5a2300') });
		this.hint = new Text({
			text: 'TAP TO CONTINUE',
			anchor: 0.5,
			style: { fontFamily: 'Oswald Variable', fontSize: 24, fill: '#ffffff', letterSpacing: 4 },
		});
		this.title.y = -90;
		this.value.y = 60;
		this.hint.y = 190;
		this.hint.alpha = 0.7;
		this.content.position.set(DESIGN.width / 2, DESIGN.height / 2 - 40);
		this.content.addChild(this.title, this.value, this.hint);
		this.addChild(shade, this.content);
		this.eventMode = 'static';
		this.cursor = 'pointer';
	}

	show({ title, value, format, countUp = false, hold = 3.5 }: BannerContent) {
		this.title.text = title;
		const counter = { value: countUp ? 0 : value };
		this.value.text = format(counter.value);
		this.visible = true;

		return new Promise<void>((resolve) => {
			const timeline = gsap.timeline();
			let closed = false;
			const close = () => {
				if (closed) return;
				closed = true;
				this.off('pointertap', close);
				timeline.kill();
				this.value.text = format(value);
				gsap.to(this, {
					alpha: 0,
					duration: 0.3,
					onComplete: () => {
						this.visible = false;
						resolve();
					},
				});
			};

			timeline
				.to(this, { alpha: 1, duration: 0.3 })
				.fromTo(this.content.scale, { x: 0.6, y: 0.6 }, { x: 1, y: 1, duration: 0.5, ease: 'back.out(2)' }, '<')
				.to(counter, {
					value,
					duration: countUp ? 1.6 : 0,
					ease: 'power1.out',
					onUpdate: () => {
						this.value.text = format(counter.value);
					},
				})
				.call(close, [], `+=${hold}`);

			this.once('pointertap', close);
		});
	}
}
