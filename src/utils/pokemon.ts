import type { PokemonTypeName } from '../types';
import type { ApiPokemonResponse, ApiPokemonSpeciesResponse, ApiEvolutionNode } from '../api/types';
import type { PokemonDetail, PokemonSprites, PokemonSpeciesDetail, EvolutionNode, EvolutionMethod } from '../types';

export function formatDexNumber(id: number): string {
  return `#${String(id).padStart(3, '0')}`;
}

export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function formatPokemonName(name: string): string {
  return name.split('-').map(capitalize).join(' ');
}

export function extractIdFromUrl(url: string): number {
  const parts = url.replace(/\/$/, '').split('/');
  return parseInt(parts[parts.length - 1], 10);
}

export function mapApiPokemonToDetail(api: ApiPokemonResponse): PokemonDetail {
  const sprites: PokemonSprites = {
    frontDefault: api.sprites.front_default,
    backDefault: api.sprites.back_default,
    frontShiny: api.sprites.front_shiny,
    backShiny: api.sprites.back_shiny,
    genIVFront: api.sprites.versions?.['generation-iv']?.['diamond-pearl']?.front_default ?? null,
    genIVBack: api.sprites.versions?.['generation-iv']?.['diamond-pearl']?.back_default ?? null,
    genIVFrontShiny: api.sprites.versions?.['generation-iv']?.['diamond-pearl']?.front_shiny ?? null,
    genIVBackShiny: api.sprites.versions?.['generation-iv']?.['diamond-pearl']?.back_shiny ?? null,
  };

  return {
    id: api.id,
    name: api.name,
    types: api.types.map((t) => t.type.name as PokemonTypeName),
    stats: api.stats.map((s) => ({
      name: s.stat.name,
      value: s.base_stat,
    })),
    abilities: api.abilities.map((a) => ({
      name: a.ability.name,
      isHidden: a.is_hidden,
    })),
    height: api.height,
    weight: api.weight,
    sprites,
    isDefault: api.is_default,
  };
}

export function mapApiSpeciesToDetail(api: ApiPokemonSpeciesResponse): PokemonSpeciesDetail {
  const enFlavorEntry = api.flavor_text_entries.find(
    (e) => e.language.name === 'en'
  );
  const enGenus = api.genera.find((g) => g.language.name === 'en');

  return {
    id: api.id,
    name: api.name,
    generation: api.generation.name,
    flavorText: enFlavorEntry?.flavor_text.replace(/[\n\f\r]/g, ' ') ?? '',
    genus: enGenus?.genus ?? '',
    evolutionChainId: extractIdFromUrl(api.evolution_chain.url),
    varieties: api.varieties.map((v) => ({
      name: v.pokemon.name,
      id: extractIdFromUrl(v.pokemon.url),
      isDefault: v.is_default,
    })),
    isLegendary: api.is_legendary,
    isMythical: api.is_mythical,
  };
}

export function mapEvolutionChain(node: ApiEvolutionNode): EvolutionNode {
  return {
    speciesId: extractIdFromUrl(node.species.url),
    speciesName: node.species.name,
    evolvesTo: node.evolves_to.map((child) => ({
      node: mapEvolutionChain(child),
      method: mapEvolutionMethod(child.evolution_details[0]),
    })),
  };
}

function mapEvolutionMethod(detail?: {
  trigger: { name: string };
  min_level: number | null;
  item: { name: string } | null;
  held_item: { name: string } | null;
  min_happiness: number | null;
  time_of_day: string;
  location: { name: string } | null;
}): EvolutionMethod {
  if (!detail) {
    return { trigger: 'unknown', item: null, minLevel: null, timeOfDay: null, location: null, happiness: null, displayText: '' };
  }

  const parts: string[] = [];
  const trigger = detail.trigger.name;

  if (trigger === 'level-up') {
    if (detail.min_level) {
      parts.push(`Lv. ${detail.min_level}`);
    }
    if (detail.min_happiness) {
      parts.push('Happiness');
    }
    if (detail.time_of_day) {
      parts.push(capitalize(detail.time_of_day));
    }
    if (detail.location) {
      parts.push(formatPokemonName(detail.location.name));
    }
  } else if (trigger === 'use-item' && detail.item) {
    parts.push(formatPokemonName(detail.item.name));
  } else if (trigger === 'trade') {
    parts.push('Trade');
    if (detail.held_item) {
      parts.push(`w/ ${formatPokemonName(detail.held_item.name)}`);
    }
  } else {
    parts.push(capitalize(trigger));
  }

  return {
    trigger,
    item: detail.item?.name ?? null,
    minLevel: detail.min_level,
    timeOfDay: detail.time_of_day || null,
    location: detail.location?.name ?? null,
    happiness: detail.min_happiness,
    displayText: parts.join(' + ') || 'Level up',
  };
}

export function getSpriteUrl(id: number, sprites: PokemonSprites, view: 'front' | 'back', shiny: boolean): string | null {
  const isGenIV = id <= 493;

  if (isGenIV) {
    if (shiny) {
      return view === 'front' ? sprites.genIVFrontShiny : sprites.genIVBackShiny;
    }
    return view === 'front' ? sprites.genIVFront : sprites.genIVBack;
  }

  // Fallback to default sprites for gen V+
  if (shiny) {
    return view === 'front' ? sprites.frontShiny : sprites.backShiny;
  }
  return view === 'front' ? sprites.frontDefault : sprites.backDefault;
}

export function getGenerationForId(id: number): number {
  if (id <= 151) return 1;
  if (id <= 251) return 2;
  if (id <= 386) return 3;
  if (id <= 493) return 4;
  if (id <= 649) return 5;
  if (id <= 721) return 6;
  if (id <= 809) return 7;
  if (id <= 905) return 8;
  return 9;
}
