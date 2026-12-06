import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const flags = process.argv.slice(2).filter((arg) => arg.startsWith('--'));
const args = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
const FILE_KEY = args[0] ?? process.env.FIGMA_FILE ?? '';
const OUT = args[1] ?? 'reference/figma';
const REFRESH = flags.includes('--refresh');
const LAYER_DEPTH = 3;
const LAYER_SCALE = 2;
const BATCH = 25;
const MAX_WAIT = 120;

const token = process.env.FIGMA_TOKEN;

class RateLimit extends Error {
	constructor(seconds) {
		super(`rate limit: Figma asks to wait ${Math.round(seconds / 3600)} h`);
	}
}

const api = async (path) => {
	if (!token) throw new Error('FIGMA_TOKEN is not set');
	if (!FILE_KEY) throw new Error('FIGMA_FILE is not set');
	for (let attempt = 1; ; attempt++) {
		const response = await fetch(`https://api.figma.com/v1/${path}`, { headers: { 'X-Figma-Token': token } });
		if (response.status === 429) {
			const wait = Number(response.headers.get('retry-after') ?? 30);
			if (wait > MAX_WAIT || attempt >= 6) throw new RateLimit(wait);
			console.log(`  rate limited, waiting ${wait}s`);
			await new Promise((resolve) => setTimeout(resolve, wait * 1000));
			continue;
		}
		if (!response.ok) throw new Error(`${path}: ${response.status} ${await response.text()}`);
		return response.json();
	}
};

const download = async (url, file) => {
	const response = await fetch(url);
	if (!response.ok) throw new Error(`${file}: ${response.status}`);
	const type = response.headers.get('content-type') ?? '';
	const extension = type.includes('jpeg')
		? 'jpg'
		: type.includes('svg')
			? 'svg'
			: type.includes('gif')
				? 'gif'
				: 'png';
	const target = extname(file) ? file : `${file}.${extension}`;
	await writeFile(target, Buffer.from(await response.arrayBuffer()));
	return target;
};

const slug = (text) =>
	text
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '') || 'layer';

const idPart = (id) => id.replace(/[^0-9]+/g, '-');

const posix = (path) => path.replaceAll('\\', '/');

const inParallel = async (items, limit, task) => {
	const queue = [...items];
	await Promise.all(
		Array.from({ length: limit }, async () => {
			while (queue.length) await task(queue.shift());
		}),
	);
};

await mkdir(join(OUT, 'fills'), { recursive: true });
await mkdir(join(OUT, 'frames'), { recursive: true });
await mkdir(join(OUT, 'layers'), { recursive: true });

const filePath = join(OUT, 'file.json');
let file;
if (!REFRESH && existsSync(filePath)) {
	file = JSON.parse(await readFile(filePath, 'utf8'));
	console.log(`cached document "${file.name}", last modified ${file.lastModified} (--refresh to download again)`);
} else {
	file = await api(`files/${FILE_KEY}`);
	await writeFile(filePath, JSON.stringify(file, null, '\t'));
	console.log(`document "${file.name}", last modified ${file.lastModified}`);
}

const index = [];
const frames = [];
const imageRefs = new Set();

const describe = (node, frame, path) => {
	const box = node.absoluteBoundingBox;
	const origin = frame.absoluteBoundingBox;
	const entry = {
		id: node.id,
		name: node.name,
		type: node.type,
		frame: frame.name,
		frameId: frame.id,
		path,
		visible: node.visible !== false,
		x: box ? +(box.x - origin.x).toFixed(2) : null,
		y: box ? +(box.y - origin.y).toFixed(2) : null,
		width: box ? +box.width.toFixed(2) : null,
		height: box ? +box.height.toFixed(2) : null,
		rotation: node.rotation ? +((node.rotation * 180) / Math.PI).toFixed(2) : 0,
		opacity: node.opacity ?? 1,
		blendMode: node.blendMode,
		fills: (node.fills ?? []).map((fill) => ({
			type: fill.type,
			visible: fill.visible !== false,
			color: fill.color,
			opacity: fill.opacity,
			imageRef: fill.imageRef,
			scaleMode: fill.scaleMode,
			imageTransform: fill.imageTransform,
			gradientStops: fill.gradientStops,
		})),
		strokes: node.strokes?.length ? node.strokes : undefined,
		effects: node.effects?.length ? node.effects : undefined,
		cornerRadius: node.cornerRadius,
	};
	if (node.type === 'TEXT') entry.text = { characters: node.characters, style: node.style };
	return entry;
};

const collectRefs = (node) => {
	for (const fill of node.fills ?? []) if (fill.imageRef) imageRefs.add(fill.imageRef);
	for (const child of node.children ?? []) collectRefs(child);
};

const walk = (node, frame, path, depth) => {
	for (const child of node.children ?? []) {
		const childPath = [...path, child.name];
		const entry = describe(child, frame, childPath);
		entry.depth = depth;
		index.push(entry);
		if (depth < LAYER_DEPTH) walk(child, frame, childPath, depth + 1);
	}
};

for (const page of file.document.children) {
	collectRefs(page);
	for (const frame of page.children ?? []) {
		if (!frame.absoluteBoundingBox) continue;
		frames.push({ page: page.name, ...describe(frame, frame, [frame.name]) });
		walk(frame, frame, [frame.name], 1);
	}
}

const fillFiles = {};
for (const name of await readdir(join(OUT, 'fills'))) {
	fillFiles[name.slice(0, name.lastIndexOf('.'))] = posix(join(OUT, 'fills', name));
}

let stopped = null;

const missingRefs = [...imageRefs].filter((ref) => !fillFiles[ref]);
console.log(`image fills: ${imageRefs.size} used, ${missingRefs.length} missing`);
if (missingRefs.length && token) {
	try {
		const fills = await api(`files/${FILE_KEY}/images`);
		await inParallel(missingRefs, 4, async (ref) => {
			const url = fills.meta?.images?.[ref];
			if (url) fillFiles[ref] = posix(await download(url, join(OUT, 'fills', ref)));
		});
	} catch (error) {
		if (!(error instanceof RateLimit)) throw error;
		stopped = error.message;
	}
}

const render = async (nodes, scale, folder) => {
	const pending = [];
	for (const node of nodes) {
		const target = join(folder(node), `${slug(node.name)}-${idPart(node.id)}.png`);
		if (existsSync(target)) node.render = posix(target);
		else pending.push({ node, target });
	}
	console.log(`  ${nodes.length - pending.length} cached, ${pending.length} to render`);
	if (!pending.length || stopped) return;
	if (!token) {
		stopped = 'FIGMA_TOKEN is not set';
		return;
	}
	for (let i = 0; i < pending.length; i += BATCH) {
		const batch = pending.slice(i, i + BATCH);
		const ids = batch.map(({ node }) => node.id).join(',');
		let result;
		try {
			result = await api(`images/${FILE_KEY}?ids=${encodeURIComponent(ids)}&format=png&scale=${scale}`);
		} catch (error) {
			if (!(error instanceof RateLimit)) throw error;
			stopped = error.message;
			return;
		}
		await inParallel(batch, 4, async ({ node, target }) => {
			const url = result.images?.[node.id];
			if (!url) return;
			await mkdir(folder(node), { recursive: true });
			node.render = posix(await download(url, target));
		});
		console.log(`  rendered ${Math.min(i + BATCH, pending.length)} / ${pending.length}`);
	}
};

console.log(`frames: ${frames.length}`);
await render(frames, 1, () => join(OUT, 'frames'));

const layers = index.filter((node) => node.visible && node.width && node.height);
console.log(`layers: ${layers.length}`);
await render(layers, LAYER_SCALE, (node) => join(OUT, 'layers', `${slug(node.frame)}-${idPart(node.frameId)}`));

for (const node of [...frames, ...index]) {
	for (const fill of node.fills) if (fill.imageRef) fill.file = fillFiles[fill.imageRef];
}

await writeFile(
	join(OUT, 'index.json'),
	JSON.stringify(
		{
			file: file.name,
			key: FILE_KEY || undefined,
			lastModified: file.lastModified,
			layerScale: LAYER_SCALE,
			complete: !stopped,
			frames,
			layers: index,
		},
		null,
		'\t',
	),
);

const rendered = layers.filter((node) => node.render).length;
console.log(`done: ${OUT}/index.json, layer renders ${rendered} / ${layers.length}`);
if (stopped) console.log(`stopped early (${stopped}); run again later to fetch the rest, cached files are kept`);
