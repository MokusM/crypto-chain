import { Assets, Container, FillGradient, Graphics, Rectangle, Sprite, Texture } from 'pixi.js';
import type { Layer } from '../constants/layout';
import type { SceneSpec } from '../constants/scenes';
import { at } from '../utils/at';
import { createLayer } from './createLayer';
import { createRoomLight } from './Room';

const EXTENSION = { height: 1200, rows: 2, shade: '#05010f' };

const extendTop = (layer: Layer) => {
	const source = Assets.get<Texture>(layer.key).source;
	const strip = new Sprite(new Texture({ source, frame: new Rectangle(0, 0, source.width, EXTENSION.rows) }));
	strip.position.set(layer.x, layer.y - EXTENSION.height);
	strip.width = layer.width;
	strip.height = EXTENSION.height;
	const shade = new Graphics().rect(layer.x, layer.y - EXTENSION.height, layer.width, EXTENSION.height).fill(
		new FillGradient({
			type: 'linear',
			start: { x: 0, y: 0 },
			end: { x: 0, y: 1 },
			colorStops: [
				{ offset: 0, color: EXTENSION.shade },
				{ offset: 0.85, color: 'rgba(5, 1, 15, 0)' },
			],
			textureSpace: 'local',
		}),
	);
	return [strip, shade];
};

export interface BuiltScene {
	backdrop: Container;
	bonus: Container;
	front: Container;
	bonusFront: Container;
	buyIndex: number;
}

export function buildScene(spec: SceneSpec): BuiltScene {
	const backdrop = new Container({ label: `${spec.mode}-backdrop`, visible: false });
	const bonus = new Container({ label: `${spec.mode}-bonus`, visible: false });
	const front = new Container({ label: `${spec.mode}-front`, visible: false });
	const bonusFront = new Container({ label: `${spec.mode}-bonus-front`, visible: false });
	front.addChild(...spec.front.map(createLayer));
	let buyIndex = 0;

	for (const item of spec.backdrop) {
		if (item === 'buy-button') buyIndex = backdrop.children.length;
		else if (item === 'room-light') backdrop.addChild(createRoomLight());
		else backdrop.addChild(createLayer(item));
	}

	if (spec.extendTop) {
		const room = at(
			spec.backdrop.filter((item): item is Layer => typeof item !== 'string'),
			0,
		);
		extendTop(room).forEach((child, index) => backdrop.addChildAt(child, index));
		buyIndex += 2;
	}

	return { backdrop, bonus, front, bonusFront, buyIndex };
}

export function buildBonus(spec: SceneSpec, { bonus, bonusFront }: BuiltScene) {
	if (bonus.children.length > 0) return;
	bonus.addChild(...spec.bonus.map(createLayer));
	bonusFront.addChild(...spec.bonusFront.map(createLayer));
	if (spec.extendTop) extendTop(at(spec.bonus, 0)).forEach((child, index) => bonus.addChildAt(child, index));
}
