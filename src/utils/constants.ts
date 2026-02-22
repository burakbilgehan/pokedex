import type { PokemonTypeName, Generation } from '../types';

export const TYPE_COLORS: Record<PokemonTypeName, string> = {
  normal: '#a8a878',
  fighting: '#c03028',
  flying: '#a890f0',
  poison: '#a040a0',
  ground: '#e0c068',
  rock: '#b8a038',
  bug: '#a8b820',
  ghost: '#705898',
  steel: '#b8b8d0',
  fire: '#f08030',
  water: '#6890f0',
  grass: '#78c850',
  electric: '#f8d030',
  psychic: '#f85888',
  ice: '#98d8d8',
  dragon: '#7038f8',
  dark: '#705848',
  fairy: '#ee99ac',
};

export const STAT_COLORS: Record<string, string> = {
  hp: '#ff5959',
  attack: '#f5ac78',
  defense: '#fae078',
  'special-attack': '#9db7f5',
  'special-defense': '#a7db8d',
  speed: '#fa92b2',
};

export const STAT_LABELS: Record<string, string> = {
  hp: 'HP',
  attack: 'ATK',
  defense: 'DEF',
  'special-attack': 'SP.ATK',
  'special-defense': 'SP.DEF',
  speed: 'SPD',
};

export const GENERATION_RANGES: Record<Generation, { start: number; end: number; label: string }> = {
  1: { start: 1, end: 151, label: 'Gen I' },
  2: { start: 152, end: 251, label: 'Gen II' },
  3: { start: 252, end: 386, label: 'Gen III' },
  4: { start: 387, end: 493, label: 'Gen IV' },
  5: { start: 494, end: 649, label: 'Gen V' },
  6: { start: 650, end: 721, label: 'Gen VI' },
  7: { start: 722, end: 809, label: 'Gen VII' },
  8: { start: 810, end: 905, label: 'Gen VIII' },
  9: { start: 906, end: 1025, label: 'Gen IX' },
};

export const TOTAL_POKEMON = 1025;
export const GEN_IV_MAX = 493;
