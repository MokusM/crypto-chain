import { sound } from '../audio/Sound';
import type { ReelSpin } from './Reels';
import type { GameParts } from './parts';

export async function spinReels({ view, round, timing }: GameParts, spin: ReelSpin) {
	sound.spinStart();
	await view.reels.spin(spin, timing());
	round.send({ type: 'stopped' });
}
