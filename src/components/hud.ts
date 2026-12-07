import type { StageLayout } from '../game/createLayout';

export interface HudProps {
	layout: StageLayout;
	bet: number;
	balance: number;
	canLower: boolean;
	canRaise: boolean;
	spinning: boolean;
	canSpin: boolean;
	turbo: boolean;
	muted: boolean;
	autoplayLeft: number;
	freeSpinsLeft: number | null;
	dimmed: boolean;
}

export interface HudEmit {
	(event: 'spin' | 'bet-down' | 'bet-up' | 'toggle-turbo' | 'toggle-sound' | 'home' | 'info' | 'stop-autoplay'): void;
	(event: 'autoplay', count: number): void;
}
