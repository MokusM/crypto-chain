import { SOUND } from '../constants/sound';

interface ToneOptions {
	type?: OscillatorType;
	gain: number;
	slideTo?: number;
	attack?: number;
}

class Sound {
	private context?: AudioContext;
	private master?: GainNode;
	private noiseBuffer?: AudioBuffer;
	private enabled = false;

	setEnabled(enabled: boolean) {
		this.enabled = enabled;
		if (!enabled) return;
		const context = this.ensure();
		if (context.state === 'suspended') void context.resume();
	}

	spinStart() {
		const now = this.now();
		if (now === null) return;
		const { duration, from, to, gain } = SOUND.spin;
		this.noise(now, duration, { from, to, gain });
	}

	reelStop(column: number) {
		const now = this.now();
		if (now === null) return;
		const { pitch, drop, step, duration, gain, click } = SOUND.reelStop;
		this.tone(pitch + column * step, now, duration, { type: 'sine', gain, slideTo: drop + column * step });
		this.noise(now, 0.03, { from: 3000, to: 5000, gain: click });
	}

	scatter() {
		const now = this.now();
		if (now === null) return;
		const { notes, duration, gain } = SOUND.scatter;
		notes.forEach((note, index) => this.tone(note, now + index * 0.09, duration, { type: 'triangle', gain }));
	}

	win(multiplier: number) {
		const now = this.now();
		if (now === null) return;
		const { notes, gap, duration, gain } = SOUND.win;
		const count = Math.min(notes.length, 2 + Math.floor(Math.log2(1 + multiplier * 2)));
		notes
			.slice(0, count)
			.forEach((note, index) => this.tone(note, now + index * gap, duration, { type: 'triangle', gain }));
	}

	bigWin() {
		const now = this.now();
		if (now === null) return;
		const { chords, step, hold, gain } = SOUND.bigWin;
		chords.forEach((chord, index) => {
			const start = now + index * step;
			const length = index === chords.length - 1 ? hold : step * 1.4;
			for (const note of chord) {
				this.tone(note, start, length, { type: 'sawtooth', gain, attack: 0.02 });
				this.tone(note * 2, start, length, { type: 'triangle', gain: gain * 0.6 });
			}
		});
	}

	freeSpins() {
		const now = this.now();
		if (now === null) return;
		const { from, to, duration, notes, gain } = SOUND.freeSpins;
		this.tone(from, now, duration, { type: 'sawtooth', gain: gain * 0.7, slideTo: to, attack: 0.05 });
		notes.forEach((note, index) =>
			this.tone(note, now + duration * 0.6 + index * 0.08, 0.35, { type: 'triangle', gain }),
		);
	}

	click() {
		const now = this.now();
		if (now === null) return;
		const { pitch, duration, gain } = SOUND.click;
		this.tone(pitch, now, duration, { type: 'square', gain });
	}

	private ensure() {
		if (!this.context) {
			this.context = new AudioContext();
			this.master = this.context.createGain();
			this.master.gain.value = SOUND.master;
			this.master.connect(this.context.destination);
		}
		return this.context;
	}

	private now() {
		if (!this.enabled || !this.context || this.context.state !== 'running') return null;
		return this.context.currentTime;
	}

	private envelope(start: number, duration: number, gain: number, attack = 0.005) {
		const context = this.context!;
		const node = context.createGain();
		node.gain.setValueAtTime(0, start);
		node.gain.linearRampToValueAtTime(gain, start + attack);
		node.gain.exponentialRampToValueAtTime(0.0001, start + duration);
		node.connect(this.master!);
		return node;
	}

	private tone(frequency: number, start: number, duration: number, options: ToneOptions) {
		const context = this.context!;
		const oscillator = context.createOscillator();
		oscillator.type = options.type ?? 'sine';
		oscillator.frequency.setValueAtTime(frequency, start);
		if (options.slideTo) oscillator.frequency.exponentialRampToValueAtTime(options.slideTo, start + duration);
		const filter = context.createBiquadFilter();
		filter.type = 'lowpass';
		filter.frequency.value = oscillator.type === 'sawtooth' ? 2400 : 8000;
		oscillator.connect(filter).connect(this.envelope(start, duration, options.gain, options.attack));
		oscillator.start(start);
		oscillator.stop(start + duration + 0.05);
	}

	private noise(start: number, duration: number, { from, to, gain }: { from: number; to: number; gain: number }) {
		const context = this.context!;
		this.noiseBuffer ??= this.createNoise(context);
		const source = context.createBufferSource();
		source.buffer = this.noiseBuffer;
		const filter = context.createBiquadFilter();
		filter.type = 'bandpass';
		filter.Q.value = 1.2;
		filter.frequency.setValueAtTime(from, start);
		filter.frequency.exponentialRampToValueAtTime(to, start + duration);
		source.connect(filter).connect(this.envelope(start, duration, gain, duration * 0.3));
		source.start(start);
		source.stop(start + duration + 0.05);
	}

	private createNoise(context: AudioContext) {
		const buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
		const data = buffer.getChannelData(0);
		for (let index = 0; index < data.length; index++) data[index] = Math.random() * 2 - 1;
		return buffer;
	}
}

export const sound = new Sound();
