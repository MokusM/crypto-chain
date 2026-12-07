import { SOUND } from '../constants/sound';

interface ToneOptions {
	type?: OscillatorType;
	gain: number;
	slideTo?: number;
	attack?: number;
}

interface Output {
	context: AudioContext;
	master: GainNode;
	noise: AudioBuffer;
}

const createNoise = (context: AudioContext) => {
	const buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
	const data = buffer.getChannelData(0);
	for (let index = 0; index < data.length; index++) data[index] = Math.random() * 2 - 1;
	return buffer;
};

const createOutput = (): Output => {
	const context = new AudioContext();
	const master = context.createGain();
	master.gain.value = SOUND.master;
	master.connect(context.destination);
	return { context, master, noise: createNoise(context) };
};

class Sound {
	private output?: Output;
	private enabled = false;

	constructor() {
		const resume = () => this.resume();
		document.addEventListener('visibilitychange', () => {
			if (!document.hidden) resume();
		});
		window.addEventListener('pointerdown', resume, true);
		window.addEventListener('keydown', resume, true);
	}

	setEnabled(enabled: boolean) {
		this.enabled = enabled;
		if (!enabled) return;
		if (!this.output) {
			this.output = createOutput();
			this.output.context.addEventListener('statechange', () => this.resume());
		}
		this.resume();
	}

	private resume() {
		const context = this.output?.context;
		if (!this.enabled || !context || context.state === 'running' || context.state === 'closed') return;
		context.resume().catch(() => undefined);
	}

	spinStart() {
		const output = this.live();
		if (!output) return;
		const { duration, from, to, gain } = SOUND.spin;
		this.noise(output, output.context.currentTime, duration, { from, to, gain });
	}

	reelStop(column: number) {
		const output = this.live();
		if (!output) return;
		const now = output.context.currentTime;
		const { pitch, drop, step, duration, gain, click } = SOUND.reelStop;
		this.tone(output, pitch + column * step, now, duration, { type: 'sine', gain, slideTo: drop + column * step });
		this.noise(output, now, click.duration, { from: click.from, to: click.to, gain: click.gain });
	}

	scatter() {
		const output = this.live();
		if (!output) return;
		const now = output.context.currentTime;
		const { notes, gap, duration, gain } = SOUND.scatter;
		notes.forEach((note, index) =>
			this.tone(output, note, now + index * gap, duration, { type: 'triangle', gain }),
		);
	}

	win(multiplier: number) {
		const output = this.live();
		if (!output) return;
		const now = output.context.currentTime;
		const { notes, gap, duration, gain } = SOUND.win;
		const count = Math.min(notes.length, 2 + Math.floor(Math.log2(1 + multiplier * 2)));
		notes
			.slice(0, count)
			.forEach((note, index) => this.tone(output, note, now + index * gap, duration, { type: 'triangle', gain }));
	}

	bigWin() {
		const output = this.live();
		if (!output) return;
		const now = output.context.currentTime;
		const { chords, step, hold, overlap, attack, octave, gain } = SOUND.bigWin;
		chords.forEach((chord, index) => {
			const start = now + index * step;
			const length = index === chords.length - 1 ? hold : step * overlap;
			for (const note of chord) {
				this.tone(output, note, start, length, { type: 'sawtooth', gain, attack });
				this.tone(output, note * 2, start, length, { type: 'triangle', gain: gain * octave });
			}
		});
	}

	freeSpins() {
		const output = this.live();
		if (!output) return;
		const now = output.context.currentTime;
		const { from, to, duration, slideGain, attack, notes, notesAt, noteGap, noteDuration, gain } = SOUND.freeSpins;
		this.tone(output, from, now, duration, { type: 'sawtooth', gain: gain * slideGain, slideTo: to, attack });
		notes.forEach((note, index) =>
			this.tone(output, note, now + duration * notesAt + index * noteGap, noteDuration, {
				type: 'triangle',
				gain,
			}),
		);
	}

	click() {
		const output = this.live();
		if (!output) return;
		const { pitch, duration, gain } = SOUND.click;
		this.tone(output, pitch, output.context.currentTime, duration, { type: 'square', gain });
	}

	private live() {
		if (!this.enabled || !this.output || this.output.context.state !== 'running') return null;
		return this.output;
	}

	private envelope(
		{ context, master }: Output,
		start: number,
		duration: number,
		gain: number,
		attack = SOUND.synth.attack,
	) {
		const node = context.createGain();
		node.gain.setValueAtTime(0, start);
		node.gain.linearRampToValueAtTime(gain, start + attack);
		node.gain.exponentialRampToValueAtTime(SOUND.synth.floor, start + duration);
		node.connect(master);
		return node;
	}

	private tone(output: Output, frequency: number, start: number, duration: number, options: ToneOptions) {
		const { context } = output;
		const oscillator = context.createOscillator();
		oscillator.type = options.type ?? 'sine';
		oscillator.frequency.setValueAtTime(frequency, start);
		if (options.slideTo) oscillator.frequency.exponentialRampToValueAtTime(options.slideTo, start + duration);
		const filter = context.createBiquadFilter();
		filter.type = 'lowpass';
		filter.frequency.value = oscillator.type === 'sawtooth' ? SOUND.synth.sawtoothLowpass : SOUND.synth.lowpass;
		oscillator.connect(filter).connect(this.envelope(output, start, duration, options.gain, options.attack));
		oscillator.start(start);
		oscillator.stop(start + duration + SOUND.synth.tail);
	}

	private noise(
		output: Output,
		start: number,
		duration: number,
		{ from, to, gain }: { from: number; to: number; gain: number },
	) {
		const { context } = output;
		const source = context.createBufferSource();
		source.buffer = output.noise;
		const filter = context.createBiquadFilter();
		filter.type = 'bandpass';
		filter.Q.value = SOUND.synth.noiseQ;
		filter.frequency.setValueAtTime(from, start);
		filter.frequency.exponentialRampToValueAtTime(to, start + duration);
		source
			.connect(filter)
			.connect(this.envelope(output, start, duration, gain, duration * SOUND.synth.noiseAttack));
		source.start(start);
		source.stop(start + duration + SOUND.synth.tail);
	}
}

export const sound = new Sound();
