import type { Id } from './types';

export const newId = (): Id => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
