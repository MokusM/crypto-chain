import { Assets } from 'pixi.js';
import '@esotericsoftware/spine-pixi-v8';
import type { Layer } from '../constants/layout';
import { MODAL_LAYERS } from '../constants/modals';
import type { SceneSpec } from '../constants/scenes';
import { ROOM_SPINE, SYMBOLS, type SpineSource } from '../constants/symbols';

const url = (path: string) => `${import.meta.env.BASE_URL}${path}`;

export const skeletonKey = (name: string) => `${name}-skeleton`;
export const atlasKey = (name: string) => `${name}-atlas`;
export const pictureKey = (name: string) => `${name}-static`;

const registered = new Set<string>();

const register = (alias: string, src: string) => {
	if (!registered.has(alias)) Assets.add({ alias, src: url(src) });
	registered.add(alias);
	return alias;
};

const spine = (name: string, source: SpineSource) => [
	register(skeletonKey(name), `spine/${source.folder}/${source.skeleton}`),
	register(atlasKey(name), `spine/${source.folder}/${source.atlas}`),
];

const layers = (list: Layer[]) => [...new Set(list.map((layer) => register(layer.key, layer.src)))];

const baseLayers = (scene: SceneSpec) => [
	...scene.backdrop.filter((item): item is Layer => typeof item !== 'string'),
	...scene.front,
];

const bonusLayers = (scene: SceneSpec) => [...scene.bonus, ...scene.bonusFront, scene.counter.plate];

export function loadScene(scene: SceneSpec) {
	return Assets.load(layers(baseLayers(scene)));
}

export function loadBonus(scene: SceneSpec) {
	return Assets.load(layers(bonusLayers(scene)));
}

export async function loadAssets(scene: SceneSpec) {
	const keys = [
		...spine('room', ROOM_SPINE),
		...Object.entries(SYMBOLS).flatMap(([id, source]) => [
			...spine(id, source),
			register(pictureKey(id), `spine/${source.folder}/static.webp`),
		]),
	];
	await Promise.all([Assets.load(keys), loadScene(scene)]);
}

export function loadModals() {
	return Assets.load(layers(MODAL_LAYERS));
}
