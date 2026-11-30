import { Assets } from 'pixi.js';
import '@esotericsoftware/spine-pixi-v8';
import { BONUS_LAYERS, FREE_SPINS_COUNTER, LAYERS, ROOM } from '../constants/layout';
import { MODAL_LAYERS } from '../constants/modals';
import { ROOM_SPINE, SYMBOLS, type SpineSource } from '../constants/symbols';

const url = (path: string) => `${import.meta.env.BASE_URL}${path}`;

export const skeletonKey = (name: string) => `${name}-skeleton`;
export const atlasKey = (name: string) => `${name}-atlas`;
export const pictureKey = (name: string) => `${name}-static`;

function addSpine(name: string, source: SpineSource, keys: string[]) {
	Assets.add({ alias: skeletonKey(name), src: url(`spine/${source.folder}/${source.skeleton}`) });
	Assets.add({ alias: atlasKey(name), src: url(`spine/${source.folder}/${source.atlas}`) });
	keys.push(skeletonKey(name), atlasKey(name));
}

export async function loadAssets() {
	const keys: string[] = [];

	for (const layer of [ROOM, ...LAYERS, ...BONUS_LAYERS, FREE_SPINS_COUNTER.plate, ...MODAL_LAYERS]) {
		if (keys.includes(layer.key)) continue;
		Assets.add({ alias: layer.key, src: url(layer.src) });
		keys.push(layer.key);
	}

	addSpine('room', ROOM_SPINE, keys);

	for (const [id, source] of Object.entries(SYMBOLS)) {
		addSpine(id, source, keys);
		Assets.add({ alias: pictureKey(id), src: url(`spine/${source.folder}/static.png`) });
		keys.push(pictureKey(id));
	}

	await Assets.load(keys);
}
