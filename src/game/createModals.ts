import type { Container } from 'pixi.js';
import { BIG_WIN_MODAL, FREE_SPINS_MODAL, TOTAL_WIN_MODAL } from '../constants/modals';
import { loadModals } from './assets';
import { Modal, type ModalContent } from './Modal';

const CLOSE_KEYS = ['Escape', 'Enter', ' '];

export function createModals(layer: Container<Modal>, place: (modal: Modal) => void) {
	const build = async () => {
		await loadModals();
		const built = {
			freeSpins: new Modal(FREE_SPINS_MODAL),
			totalWin: new Modal(TOTAL_WIN_MODAL),
			bigWin: new Modal(BIG_WIN_MODAL),
		};
		for (const modal of Object.values(built)) {
			place(modal);
			layer.addChild(modal);
		}
		return built;
	};

	type Modals = Awaited<ReturnType<typeof build>>;

	const tryBuild = () =>
		build().catch((error) => {
			console.error(error);
			return null;
		});

	const loaded = tryBuild();
	let modals: Promise<Modals | null> = loaded;

	const open = async (name: keyof Modals, content: ModalContent) => {
		const ready = await modals;
		if (!ready) {
			modals = tryBuild();
			return;
		}
		const modal = ready[name];
		const closeByKey = (event: KeyboardEvent) => {
			if (event.repeat || !CLOSE_KEYS.includes(event.key)) return;
			event.preventDefault();
			modal.close();
		};
		window.addEventListener('keydown', closeByKey);
		try {
			await modal.show(content);
		} finally {
			window.removeEventListener('keydown', closeByKey);
		}
	};

	return { loaded, open };
}

export type Modals = ReturnType<typeof createModals>;
