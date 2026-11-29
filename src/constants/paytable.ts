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
	shib: { 3: 15, 4: 50, 5: 200 },
	bitcoin: { 3: 8, 4: 25, 5: 100 },
	ethereum: { 3: 6, 4: 20, 5: 80 },
	solana: { 3: 4, 4: 12, 5: 50 },
	litecoin: { 3: 3, 4: 10, 5: 40 },
};

export const SCATTER_PAYS: Record<number, number> = { 3: 2, 4: 10, 5: 50 };

export const FREE_SPINS_TRIGGER = 3;

export const FREE_SPINS_AWARD: Record<number, number> = { 3: 10, 4: 15, 5: 20 };

export const BUY_FREE_SPINS = { spins: 10, price: 37 };

export const FREE_SPIN_WEIGHTS: Record<SymbolId, number>[] = [
	{ wild: 3, scatter: 1, bull: 5, bear: 5, shib: 5, bitcoin: 6, ethereum: 5, solana: 5, litecoin: 5 },
	{ wild: 8, scatter: 1, bull: 6, bear: 5, shib: 5, bitcoin: 6, ethereum: 5, solana: 5, litecoin: 4 },
	{ wild: 8, scatter: 1, bull: 6, bear: 5, shib: 5, bitcoin: 6, ethereum: 5, solana: 5, litecoin: 4 },
	{ wild: 8, scatter: 1, bull: 6, bear: 5, shib: 5, bitcoin: 6, ethereum: 5, solana: 5, litecoin: 4 },
	{ wild: 3, scatter: 1, bull: 5, bear: 5, shib: 5, bitcoin: 6, ethereum: 5, solana: 5, litecoin: 5 },
];

export const REEL_WEIGHTS: Record<SymbolId, number>[] = [
	{ wild: 1, scatter: 1, bull: 3, bear: 4, shib: 4, bitcoin: 6, ethereum: 6, solana: 7, litecoin: 8 },
	{ wild: 3, scatter: 2, bull: 3, bear: 4, shib: 4, bitcoin: 6, ethereum: 6, solana: 7, litecoin: 8 },
	{ wild: 3, scatter: 1, bull: 3, bear: 4, shib: 4, bitcoin: 6, ethereum: 6, solana: 7, litecoin: 8 },
	{ wild: 3, scatter: 2, bull: 3, bear: 4, shib: 4, bitcoin: 6, ethereum: 6, solana: 7, litecoin: 8 },
	{ wild: 1, scatter: 1, bull: 3, bear: 4, shib: 4, bitcoin: 6, ethereum: 6, solana: 7, litecoin: 8 },
];

export const STRIP_SEED = 20261129;
