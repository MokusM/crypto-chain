import { spawnSync } from 'node:child_process';
import { mkdir, readFile, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const CACHE = 'reference/figma';
const OUT = 'public/images';
const QUALITY = 86;

const ART = {
	'151:35': 'bonus/background',
	'151:36': 'bonus/counter',
	'151:39': 'bonus/screen',
	'151:40': 'bonus/frame',
	'151:87': 'modals/shine-green',
	'151:62': 'modals/shine-gold',
	'151:89': 'modals/plate',
	'151:88': 'modals/free-spins-coins',
	'151:90': 'modals/free-spins-title',
	'151:96': 'modals/buy-field',
	'151:98': 'modals/buy-title',
	'151:101': 'modals/button-confirm',
	'151:102': 'modals/button-cancel',
	'151:63': 'modals/total-win-particles',
	'151:65': 'modals/total-win-circuit',
	'151:66': 'modals/total-win-circuit-bottom',
	'151:67': 'modals/total-win-coins',
	'151:69': 'modals/total-win-solana-1',
	'151:70': 'modals/total-win-solana-2',
	'151:71': 'modals/total-win-solana-3',
	'151:72': 'modals/total-win-solana-4',
	'151:73': 'modals/total-win-title',
	'151:75': 'modals/total-win-amount',
	'151:78': ['modals/big-win-stream', 0.5],
	'151:79': 'modals/big-win-solana',
	'151:80': 'modals/big-win-bitcoin',
	'151:81': 'modals/big-win-coins',
	'151:83': 'modals/big-win-amount',
	'151:85': 'modals/big-win-title',
	'151:140': 'mobile/room',
	'151:141': 'mobile/monitor-leg',
	'151:142': 'mobile/headphones',
	'151:143': 'mobile/bull',
	'151:144': 'mobile/keyboard',
	'151:247': 'mobile/bonus-background',
	'151:248': 'mobile/bonus-counter',
};

const probe = (file) => {
	const result = spawnSync(
		'ffprobe',
		['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', file],
		{ encoding: 'utf8' },
	);
	const [width, height] = result.stdout.trim().split(',').map(Number);
	return { width, height };
};

const cropFor = (fill, size) => {
	const transform = fill.scaleMode === 'STRETCH' ? fill.imageTransform : null;
	if (!transform) return null;
	const [[scaleX, , offsetX], [, scaleY, offsetY]] = transform;
	if (scaleX >= 1 && scaleY >= 1) return null;
	const width = Math.round(Math.min(scaleX, 1) * size.width);
	const height = Math.round(Math.min(scaleY, 1) * size.height);
	return `crop=${width}:${height}:${Math.round(offsetX * size.width)}:${Math.round(offsetY * size.height)}`;
};

const { layers } = JSON.parse(await readFile(join(CACHE, 'index.json'), 'utf8'));
let total = 0;

for (const [id, spec] of Object.entries(ART)) {
	const [name, scale = 1] = Array.isArray(spec) ? spec : [spec];
	const layer = layers.find((entry) => entry.id === id);
	const fill = layer?.fills.find((entry) => entry.file);
	if (!fill) throw new Error(`${id} ${name}: no image fill in the cache`);
	const target = join(OUT, `${name}.webp`);
	await mkdir(dirname(target), { recursive: true });
	const source = fill.file;
	const filters = [cropFor(fill, probe(source)), scale !== 1 && `scale=iw*${scale}:-1:flags=lanczos`].filter(Boolean);
	const result = spawnSync(
		'ffmpeg',
		[
			'-v',
			'error',
			'-y',
			'-i',
			source,
			...(filters.length ? ['-vf', filters.join(',')] : []),
			'-c:v',
			'libwebp',
			'-quality',
			String(QUALITY),
			'-pix_fmt',
			source.endsWith('.png') ? 'yuva420p' : 'yuv420p',
			target,
		],
		{ encoding: 'utf8' },
	);
	if (result.status !== 0) throw new Error(`${name}: ${result.stderr}`);
	const { size } = await stat(target);
	total += size;
	const { width, height } = probe(target);
	console.log(`${name.padEnd(32)} ${`${width}x${height}`.padEnd(10)} ${Math.round(size / 1024)} KB`);
}

console.log(`total ${(total / 1024 / 1024).toFixed(1)} MB`);
