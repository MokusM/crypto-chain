import { BlurFilter, Container, Graphics, Sprite, Texture } from 'pixi.js';
import gsap from 'gsap';
import { REELS } from '../constants/layout';
import type { SymbolId } from '../constants/symbols';
import { REEL_BLUR, type SpinTiming } from '../constants/timing';
import type { Cell } from '../slot/evaluate';
import { at } from '../utils/at';
import { pictureKey } from './assets';
import { SymbolView } from './SymbolView';

const rowY = (row: number) => (row - (REELS.rows - 1) / 2) * REELS.cellHeight;
const columnX = (column: number) => (column - (REELS.columns - 1) / 2) * REELS.cellWidth;

export interface ReelSpin {
	columns: SymbolId[][];
	strips: SymbolId[][];
	stops: number[];
}

export interface ReelEvents {
	onStop: (column: number) => void;
	onScatter: (column: number) => void;
}

interface Reel {
	strip: Container;
	blur: BlurFilter;
	views: SymbolView[];
	sprites: Sprite[];
}

export class Reels extends Container {
	private readonly reels: Reel[];

	constructor(
		rows: SymbolId[][],
		private readonly events: ReelEvents,
	) {
		super({ label: 'reels' });
		this.position.set(REELS.centerX, REELS.centerY);

		const spinLayer = new Container({ label: 'spin-layer' });
		const mask = new Graphics()
			.rect(
				(-REELS.columns / 2) * REELS.cellWidth - REELS.maskBleed,
				(-REELS.rows / 2) * REELS.cellHeight,
				REELS.columns * REELS.cellWidth + REELS.maskBleed * 2,
				REELS.rows * REELS.cellHeight,
			)
			.fill(0xffffff);
		spinLayer.addChild(mask);
		spinLayer.mask = mask;

		this.reels = Array.from({ length: REELS.columns }, (_, column) => {
			const strip = new Container({ label: `strip-${column}`, x: columnX(column), visible: false });
			spinLayer.addChild(strip);
			const views = Array.from({ length: REELS.rows }, (_, row) => {
				const view = new SymbolView(at(at(rows, row), column));
				view.position.set(columnX(column), rowY(row));
				return view;
			});
			return {
				strip,
				blur: new BlurFilter({ strengthX: 0, strengthY: 0, quality: REEL_BLUR.quality }),
				views,
				sprites: [],
			};
		});

		this.addChild(spinLayer, ...this.views());
	}

	spin({ columns, strips, stops }: ReelSpin, timing: SpinTiming) {
		this.dimAll(false);
		return Promise.all(
			columns.map((symbols, column) =>
				this.spinColumn(column, symbols, at(strips, column), at(stops, column), timing),
			),
		);
	}

	async showWins(cells: Cell[]) {
		if (cells.length === 0) return;
		const winners = new Set(cells.map(({ column, row }) => at(at(this.reels, column).views, row)));
		for (const view of this.views()) view.dim(!winners.has(view));
		await Promise.all([...winners].map((view) => view.playWin()));
	}

	dimAll(dimmed: boolean) {
		for (const view of this.views()) view.dim(dimmed);
	}

	private views() {
		return this.reels.flatMap((reel) => reel.views);
	}

	private spinColumn(column: number, result: SymbolId[], source: SymbolId[], stop: number, timing: SpinTiming) {
		const { strip, blur, views, sprites } = at(this.reels, column);
		const duration = timing.duration + timing.stagger * column;
		const filler = Array.from({ length: Math.ceil(timing.speed * duration) }, (_, index) =>
			at(source, (stop + REELS.rows + index) % source.length),
		);
		const sequence = [...result, ...filler, ...views.map((view) => view.id)];
		const distance = (sequence.length - REELS.rows) * REELS.cellHeight;

		while (sprites.length < sequence.length) {
			const sprite = new Sprite({ anchor: 0.5 });
			sprite.scale.set(REELS.symbolScale);
			sprites.push(sprite);
			strip.addChild(sprite);
		}
		sprites.forEach((sprite, index) => {
			const id = sequence[index];
			sprite.visible = id !== undefined;
			if (!id) return;
			sprite.texture = Texture.from(pictureKey(id));
			sprite.y = rowY(index - (sequence.length - REELS.rows));
		});
		strip.y = 0;
		strip.visible = true;
		for (const view of views) view.visible = false;

		return new Promise<void>((resolve) => {
			gsap.timeline({
				onComplete: () => {
					strip.visible = false;
					views.forEach((view, row) => {
						view.setSymbol(at(result, row));
						view.visible = true;
						view.playLanding();
					});
					if (result.includes('scatter')) this.events.onScatter(column);
					resolve();
				},
			})
				.to(strip, { y: -timing.bounce * REELS.cellHeight, duration: timing.windup, ease: 'power2.out' })
				.call(() => {
					blur.strengthY = 0;
					if (timing.blur) strip.filters = [blur];
				})
				.to(blur, { strengthY: timing.blur, duration: REEL_BLUR.rampIn }, '<')
				.to(strip, { y: distance + timing.bounce * REELS.cellHeight, duration, ease: 'power1.in' }, '<')
				.call(() => {
					strip.filters = [];
					this.events.onStop(column);
				})
				.to(strip, { y: distance, duration: timing.land, ease: 'power2.out' });
		});
	}
}
