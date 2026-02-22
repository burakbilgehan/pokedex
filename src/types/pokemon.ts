export type PokemonTypeName =
  | 'normal' | 'fighting' | 'flying' | 'poison' | 'ground' | 'rock'
  | 'bug' | 'ghost' | 'steel' | 'fire' | 'water' | 'grass'
  | 'electric' | 'psychic' | 'ice' | 'dragon' | 'dark' | 'fairy';

export type Generation = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export interface PokemonSummary {
  id: number;
  name: string;
}

export interface PokemonDetail {
  id: number;
  name: string;
  types: PokemonTypeName[];
  stats: PokemonStat[];
  abilities: PokemonAbility[];
  height: number;
  weight: number;
  sprites: PokemonSprites;
  isDefault: boolean;
}

export interface PokemonStat {
  name: string;
  value: number;
}

export interface PokemonAbility {
  name: string;
  isHidden: boolean;
}

export interface PokemonSprites {
  frontDefault: string | null;
  backDefault: string | null;
  frontShiny: string | null;
  backShiny: string | null;
  genIVFront: string | null;
  genIVBack: string | null;
  genIVFrontShiny: string | null;
  genIVBackShiny: string | null;
}

export interface PokemonSpeciesDetail {
  id: number;
  name: string;
  generation: string;
  flavorText: string;
  genus: string;
  evolutionChainId: number;
  varieties: PokemonVariety[];
  isLegendary: boolean;
  isMythical: boolean;
}

export interface PokemonVariety {
  name: string;
  id: number;
  isDefault: boolean;
}

export interface EvolutionNode {
  speciesId: number;
  speciesName: string;
  evolvesTo: EvolutionEdge[];
}

export interface EvolutionEdge {
  node: EvolutionNode;
  method: EvolutionMethod;
}

export interface EvolutionMethod {
  trigger: string;
  item: string | null;
  minLevel: number | null;
  timeOfDay: string | null;
  location: string | null;
  happiness: number | null;
  displayText: string;
}

export interface TypePokemonList {
  name: PokemonTypeName;
  pokemonIds: number[];
}
