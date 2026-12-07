import { Container, type Application } from 'pixi.js';
import { START_GRID } from '../constants/symbols';
import { sound } from '../audio/Sound';
import { BonusLook } from './BonusLook';
import { FreeSpinsCounter } from './FreeSpinsCounter';
import type { Modal } from './Modal';
import { Reels } from './Reels';
import { BuyButton } from './Room';
import { WinCounter } from './WinCounter';

export function createView(app: Application) {
	const scenery = new Container({ label: 'scenery' });
	const foreground = new Container({ label: 'foreground' });
	const buyButton = new BuyButton();
	const look = new BonusLook();
	const reels = new Reels(START_GRID, {
		onStop: (column) => sound.reelStop(column),
		onScatter: () => sound.scatter(),
	});
	const counter = new WinCounter();
	const freeSpinsCounter = new FreeSpinsCounter();
	const modalLayer = new Container<Modal>({ label: 'modals' });
	const world = new Container({ label: 'world' });
	world.addChild(scenery, reels, foreground, counter, freeSpinsCounter, look.overlay, modalLayer);
	app.stage.addChild(world);

	return { app, world, scenery, foreground, buyButton, look, reels, counter, freeSpinsCounter, modalLayer };
}

export type GameView = ReturnType<typeof createView>;
