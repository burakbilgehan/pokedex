export interface ApiPokemonListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Array<{ name: string; url: string }>;
}

export interface ApiPokemonResponse {
  id: number;
  name: string;
  height: number;
  weight: number;
  is_default: boolean;
  types: Array<{
    slot: number;
    type: { name: string; url: string };
  }>;
  stats: Array<{
    base_stat: number;
    effort: number;
    stat: { name: string; url: string };
  }>;
  abilities: Array<{
    ability: { name: string; url: string };
    is_hidden: boolean;
    slot: number;
  }>;
  sprites: {
    front_default: string | null;
    back_default: string | null;
    front_shiny: string | null;
    back_shiny: string | null;
    front_female: string | null;
    back_female: string | null;
    other: {
      'official-artwork': {
        front_default: string | null;
        front_shiny: string | null;
      };
    };
    versions: {
      'generation-iv': {
        'diamond-pearl': {
          front_default: string | null;
          back_default: string | null;
          front_shiny: string | null;
          back_shiny: string | null;
        };
      };
    };
  };
  species: { name: string; url: string };
  forms: Array<{ name: string; url: string }>;
}

export interface ApiPokemonSpeciesResponse {
  id: number;
  name: string;
  generation: { name: string; url: string };
  is_legendary: boolean;
  is_mythical: boolean;
  evolution_chain: { url: string };
  evolves_from_species: { name: string; url: string } | null;
  flavor_text_entries: Array<{
    flavor_text: string;
    language: { name: string; url: string };
    version: { name: string; url: string };
  }>;
  genera: Array<{
    genus: string;
    language: { name: string; url: string };
  }>;
  varieties: Array<{
    is_default: boolean;
    pokemon: { name: string; url: string };
  }>;
}

export interface ApiEvolutionChainResponse {
  id: number;
  chain: ApiEvolutionNode;
}

export interface ApiEvolutionNode {
  species: { name: string; url: string };
  is_baby: boolean;
  evolves_to: ApiEvolutionNode[];
  evolution_details: Array<{
    trigger: { name: string; url: string };
    min_level: number | null;
    item: { name: string; url: string } | null;
    held_item: { name: string; url: string } | null;
    known_move: { name: string; url: string } | null;
    known_move_type: { name: string; url: string } | null;
    min_happiness: number | null;
    min_affection: number | null;
    time_of_day: string;
    location: { name: string; url: string } | null;
    gender: number | null;
    needs_overworld_rain: boolean;
    party_species: { name: string; url: string } | null;
    party_type: { name: string; url: string } | null;
    relative_physical_stats: number | null;
    trade_species: { name: string; url: string } | null;
    turn_upside_down: boolean;
  }>;
}

export interface ApiTypeResponse {
  id: number;
  name: string;
  pokemon: Array<{
    pokemon: { name: string; url: string };
    slot: number;
  }>;
}

export interface ApiAbilityResponse {
  id: number;
  name: string;
  effect_entries: Array<{
    effect: string;
    short_effect: string;
    language: { name: string };
  }>;
  flavor_text_entries: Array<{
    flavor_text: string;
    language: { name: string };
  }>;
}
