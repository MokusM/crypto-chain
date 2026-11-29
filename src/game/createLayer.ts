import { Sprite } from 'pixi.js';
import type { Layer } from '../constants/layout';

export function createLayer(layer: Layer) {
	const sprite = Sprite.from(layer.key);
	sprite.label = layer.key;
	sprite.position.set(layer.x, layer.y);
	sprite.width = layer.width;
	sprite.height = layer.height;
	return sprite;
}
