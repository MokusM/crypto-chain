import type { SymbolId } from '../constants/symbols';
import { sound } from '../audio/Sound';
import type { GameParts } from './parts';

export async function spinReels({ view, round, timing }: GameParts, columns: SymbolId[][]) {
	sound.spinStart();
	await view.reels.spin(columns, timing());
	round.send({ type: 'stopped' });
}
