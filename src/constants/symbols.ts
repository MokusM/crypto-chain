export const SYMBOL_IDS = [
	'wild',
	'scatter',
	'bull',
	'bear',
	'shib',
	'bitcoin',
	'ethereum',
	'solana',
	'litecoin',
] as const;

export type SymbolId = (typeof SYMBOL_IDS)[number];

export interface SpineSource {
	folder: string;
	skeleton: string;
	atlas: string;
}

export const ROOM_SPINE: SpineSource = { folder: 'background', skeleton: 'room.json', atlas: 'room.atlas' };

export const SYMBOLS: Record<SymbolId, SpineSource> = {
	wild: { folder: 'wild', skeleton: 'wild.json', atlas: 'wild.atlas' },
	scatter: { folder: 'scatter', skeleton: 'scatter.json', atlas: 'scatter.atlas' },
	bull: { folder: 'bull', skeleton: 'bull.json', atlas: 'bull.atlas' },
	bear: { folder: 'bear', skeleton: 'bear.json', atlas: 'bear.atlas' },
	shib: { folder: 'shib', skeleton: 'shib.json', atlas: 'shib.atlas' },
	bitcoin: { folder: 'bitcoin', skeleton: 'btc.json', atlas: 'btc.atlas' },
	ethereum: { folder: 'ethereum', skeleton: 'ethereum.json', atlas: 'ethereum.atlas' },
	solana: { folder: 'solana', skeleton: 'solana.json', atlas: 'solana.atlas' },
	litecoin: { folder: 'litecoin', skeleton: 'litecoin.json', atlas: 'litecoin.atlas' },
};

export const START_GRID: SymbolId[][] = [
	['wild', 'bitcoin', 'solana', 'ethereum', 'scatter'],
	['solana', 'litecoin', 'bull', 'wild', 'bitcoin'],
	['shib', 'ethereum', 'litecoin', 'bear', 'solana'],
];

export const SYMBOL_NAMES: Record<SymbolId, string> = {
	wild: 'Wild',
	scatter: 'Scatter',
	bull: 'Bull',
	bear: 'Bear',
	shib: 'Shiba Inu',
	bitcoin: 'Bitcoin',
	ethereum: 'Ethereum',
	solana: 'Solana',
	litecoin: 'Litecoin',
};
