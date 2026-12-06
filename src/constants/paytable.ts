import type { SymbolId } from './symbols';

export const PAYLINES: number[][] = [
	[1, 1, 1, 1, 1],
	[0, 0, 0, 0, 0],
	[2, 2, 2, 2, 2],
	[0, 1, 2, 1, 0],
	[2, 1, 0, 1, 2],
	[0, 0, 1, 2, 2],
	[2, 2, 1, 0, 0],
	[1, 0, 0, 0, 1],
	[1, 2, 2, 2, 1],
	[1, 0, 1, 2, 1],
];

export const LINE_PAYS: Partial<Record<SymbolId, Record<3 | 4 | 5, number>>> = {
	wild: { 3: 50, 4: 200, 5: 1000 },
	bull: { 3: 25, 4: 100, 5: 500 },
	bear: { 3: 20, 4: 75, 5: 300 },
	shib: { 3: 12, 4: 45, 5: 180 },
	bitcoin: { 3: 4, 4: 15, 5: 60 },
	ethereum: { 3: 1.5, 4: 8, 5: 30 },
	solana: { 3: 1, 4: 3, 5: 12 },
	litecoin: { 3: 1, 4: 2, 5: 10 },
};

export const SCATTER_PAYS: Record<number, number> = { 3: 1, 4: 5, 5: 25 };

export const FREE_SPINS_TRIGGER = 3;

export const FREE_SPINS_AWARD: Record<number, number> = { 3: 10, 4: 15, 5: 20 };

export const BUY_FREE_SPINS = { spins: 10, price: 15 };

export const FREE_SPIN_WEIGHTS: Record<SymbolId, number>[] = [
	{ wild: 2, scatter: 1, bull: 4, bear: 4, shib: 5, bitcoin: 6, ethereum: 6, solana: 7, litecoin: 8 },
	{ wild: 8, scatter: 1, bull: 4, bear: 4, shib: 5, bitcoin: 6, ethereum: 6, solana: 7, litecoin: 8 },
	{ wild: 8, scatter: 1, bull: 4, bear: 4, shib: 5, bitcoin: 6, ethereum: 6, solana: 7, litecoin: 8 },
	{ wild: 8, scatter: 1, bull: 4, bear: 4, shib: 5, bitcoin: 6, ethereum: 6, solana: 7, litecoin: 8 },
	{ wild: 2, scatter: 1, bull: 4, bear: 4, shib: 5, bitcoin: 6, ethereum: 6, solana: 7, litecoin: 8 },
];

export const REEL_WEIGHTS: Record<SymbolId, number>[] = [
	{ wild: 1, scatter: 2, bull: 3, bear: 3, shib: 4, bitcoin: 5, ethereum: 6, solana: 10, litecoin: 13 },
	{ wild: 8, scatter: 3, bull: 3, bear: 3, shib: 4, bitcoin: 5, ethereum: 6, solana: 10, litecoin: 13 },
	{ wild: 8, scatter: 2, bull: 3, bear: 3, shib: 4, bitcoin: 5, ethereum: 6, solana: 10, litecoin: 13 },
	{ wild: 8, scatter: 3, bull: 3, bear: 3, shib: 4, bitcoin: 5, ethereum: 6, solana: 10, litecoin: 13 },
	{ wild: 1, scatter: 2, bull: 3, bear: 3, shib: 4, bitcoin: 5, ethereum: 6, solana: 10, litecoin: 13 },
];

export const STRIP_SEED = 20261129;

export const BIG_WIN = 10;

export const RTP = 0.98105483;
