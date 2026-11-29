import { FillGradient, Text } from 'pixi.js';
import gsap from 'gsap';
import { WIN_COUNTER } from '../constants/layout';
import { WIN_COUNT_DURATION } from '../constants/timing';

const format = (value: number) => Math.round(value).toLocaleString('en-US').replaceAll(',', ' ');

export class WinCounter extends Text {
	private readonly state = { value: 0 };

	constructor() {
		super({
			text: '',
			style: {
				fontFamily: WIN_COUNTER.font,
				fontWeight: '700',
				fontSize: WIN_COUNTER.fontSize,
				fill: new FillGradient({
					type: 'linear',
					start: { x: 0, y: 0 },
					end: { x: 0, y: 1 },
					colorStops: [
						{ offset: 0, color: '#ffe94a' },
						{ offset: 1, color: '#ff8a00' },
					],
					textureSpace: 'local',
				}),
				stroke: { color: '#6a2a00', width: 4, join: 'round' },
				dropShadow: { color: '#000000', alpha: 0.5, blur: 6, distance: 2, angle: Math.PI / 2 },
			},
		});
		this.label = 'win-counter';
		this.position.set(WIN_COUNTER.x, WIN_COUNTER.y);
		this.alpha = 0;
	}

	show(amount: number, from = 0) {
		this.state.value = from;
		this.text = format(from);
		gsap.killTweensOf(this.state);
		gsap.to(this, { alpha: 1, duration: 0.15, overwrite: true });
		return gsap.to(this.state, {
			value: amount,
			duration: WIN_COUNT_DURATION,
			ease: 'power1.out',
			onUpdate: () => {
				this.text = format(this.state.value);
			},
		});
	}

	hide() {
		gsap.killTweensOf(this.state);
		gsap.to(this, { alpha: 0, duration: 0.15, overwrite: true });
	}
}
