import { CURRENCY } from '../constants/hud';

export const spaced = (value: number) => Math.round(value).toLocaleString('en-US').replaceAll(',', ' ');

export const money = (value: number) => `${spaced(value)} ${CURRENCY}`;
