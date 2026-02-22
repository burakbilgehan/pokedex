import type { ApiPokemonResponse, ApiPokemonSpeciesResponse, ApiEvolutionChainResponse, ApiTypeResponse, ApiAbilityResponse } from '../../api/types';

// ─── Pokemon List Response ────────────────────────────────────────────────────

export const mockPokemonListResponse = {
  count: 1025,
  next: null,
  previous: null,
  results: [
    { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' },
    { name: 'ivysaur', url: 'https://pokeapi.co/api/v2/pokemon/2/' },
    { name: 'venusaur', url: 'https://pokeapi.co/api/v2/pokemon/3/' },
    { name: 'charizard', url: 'https://pokeapi.co/api/v2/pokemon/6/' },
    { name: 'pikachu', url: 'https://pokeapi.co/api/v2/pokemon/25/' },
  ],
};

// ─── Helper: create a full ApiPokemonResponse ─────────────────────────────────

function makePokemonResponse(overrides: {
  id: number;
  name: string;
  types: string[];
  height?: number;
  weight?: number;
}): ApiPokemonResponse {
  const { id, name, types, height = 7, weight = 69 } = overrides;
  return {
    id,
    name,
    height,
    weight,
    is_default: true,
    types: types.map((t, i) => ({
      slot: i + 1,
      type: { name: t, url: `https://pokeapi.co/api/v2/type/${t}/` },
    })),
    stats: [
      { base_stat: 45, effort: 0, stat: { name: 'hp', url: 'https://pokeapi.co/api/v2/stat/1/' } },
      { base_stat: 49, effort: 0, stat: { name: 'attack', url: 'https://pokeapi.co/api/v2/stat/2/' } },
      { base_stat: 49, effort: 0, stat: { name: 'defense', url: 'https://pokeapi.co/api/v2/stat/3/' } },
      { base_stat: 65, effort: 1, stat: { name: 'special-attack', url: 'https://pokeapi.co/api/v2/stat/4/' } },
      { base_stat: 65, effort: 0, stat: { name: 'special-defense', url: 'https://pokeapi.co/api/v2/stat/5/' } },
      { base_stat: 45, effort: 0, stat: { name: 'speed', url: 'https://pokeapi.co/api/v2/stat/6/' } },
    ],
    abilities: [
      { ability: { name: 'overgrow', url: 'https://pokeapi.co/api/v2/ability/65/' }, is_hidden: false, slot: 1 },
      { ability: { name: 'chlorophyll', url: 'https://pokeapi.co/api/v2/ability/34/' }, is_hidden: true, slot: 3 },
    ],
    sprites: {
      front_default: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`,
      back_default: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/${id}.png`,
      front_shiny: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/shiny/${id}.png`,
      back_shiny: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/shiny/${id}.png`,
      front_female: null,
      back_female: null,
      other: {
        'official-artwork': {
          front_default: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
          front_shiny: null,
        },
      },
      versions: {
        'generation-iv': {
          'diamond-pearl': {
            front_default: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-iv/diamond-pearl/${id}.png`,
            back_default: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-iv/diamond-pearl/back/${id}.png`,
            front_shiny: null,
            back_shiny: null,
          },
        },
      },
    },
    species: { name, url: `https://pokeapi.co/api/v2/pokemon-species/${id}/` },
    forms: [{ name, url: `https://pokeapi.co/api/v2/pokemon-form/${id}/` }],
  };
}

export const mockBulbasaur = makePokemonResponse({ id: 1, name: 'bulbasaur', types: ['grass', 'poison'], height: 7, weight: 69 });
export const mockIvysaur = makePokemonResponse({ id: 2, name: 'ivysaur', types: ['grass', 'poison'], height: 10, weight: 130 });
export const mockVenusaur = makePokemonResponse({ id: 3, name: 'venusaur', types: ['grass', 'poison'], height: 20, weight: 1000 });
export const mockCharizard = makePokemonResponse({ id: 6, name: 'charizard', types: ['fire', 'flying'], height: 17, weight: 905 });
export const mockPikachu = makePokemonResponse({ id: 25, name: 'pikachu', types: ['electric'], height: 4, weight: 60 });

export const mockPokemonById: Record<number, ApiPokemonResponse> = {
  1: mockBulbasaur,
  2: mockIvysaur,
  3: mockVenusaur,
  6: mockCharizard,
  25: mockPikachu,
};

export const mockPokemonByName: Record<string, ApiPokemonResponse> = {
  bulbasaur: mockBulbasaur,
  ivysaur: mockIvysaur,
  venusaur: mockVenusaur,
  charizard: mockCharizard,
  pikachu: mockPikachu,
};

// ─── Species Responses ────────────────────────────────────────────────────────

function makeSpeciesResponse(overrides: {
  id: number;
  name: string;
  generation: string;
  evolutionChainUrl: string;
  flavorText?: string;
  genus?: string;
}): ApiPokemonSpeciesResponse {
  const { id, name, generation, evolutionChainUrl, flavorText = 'A strange seed was planted.', genus = 'Seed Pokémon' } = overrides;
  return {
    id,
    name,
    generation: { name: generation, url: `https://pokeapi.co/api/v2/generation/${generation}/` },
    is_legendary: false,
    is_mythical: false,
    evolution_chain: { url: evolutionChainUrl },
    evolves_from_species: null,
    flavor_text_entries: [
      { flavor_text: flavorText, language: { name: 'en', url: '' }, version: { name: 'red', url: '' } },
    ],
    genera: [
      { genus, language: { name: 'en', url: '' } },
    ],
    varieties: [
      { is_default: true, pokemon: { name, url: `https://pokeapi.co/api/v2/pokemon/${id}/` } },
    ],
  };
}

export const mockBulbasaurSpecies = makeSpeciesResponse({
  id: 1, name: 'bulbasaur', generation: 'generation-i',
  evolutionChainUrl: 'https://pokeapi.co/api/v2/evolution-chain/1/',
  flavorText: 'A strange seed was planted on its back at birth.',
  genus: 'Seed Pokémon',
});

export const mockPikachuSpecies = makeSpeciesResponse({
  id: 25, name: 'pikachu', generation: 'generation-i',
  evolutionChainUrl: 'https://pokeapi.co/api/v2/evolution-chain/10/',
  flavorText: 'When several of these POKéMON gather, their electricity can cause lightning storms.',
  genus: 'Mouse Pokémon',
});

export const mockCharizardSpecies = makeSpeciesResponse({
  id: 6, name: 'charizard', generation: 'generation-i',
  evolutionChainUrl: 'https://pokeapi.co/api/v2/evolution-chain/2/',
  flavorText: 'Spits fire that is hot enough to melt boulders.',
  genus: 'Flame Pokémon',
});

export const mockSpeciesById: Record<number, ApiPokemonSpeciesResponse> = {
  1: mockBulbasaurSpecies,
  6: mockCharizardSpecies,
  25: mockPikachuSpecies,
};

// ─── Evolution Chain Responses ────────────────────────────────────────────────

export const mockEvolutionChain1: ApiEvolutionChainResponse = {
  id: 1,
  chain: {
    species: { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon-species/1/' },
    is_baby: false,
    evolution_details: [],
    evolves_to: [
      {
        species: { name: 'ivysaur', url: 'https://pokeapi.co/api/v2/pokemon-species/2/' },
        is_baby: false,
        evolution_details: [{
          trigger: { name: 'level-up', url: '' },
          min_level: 16, item: null, held_item: null, known_move: null,
          known_move_type: null, min_happiness: null, min_affection: null,
          time_of_day: '', location: null, gender: null,
          needs_overworld_rain: false, party_species: null, party_type: null,
          relative_physical_stats: null, trade_species: null, turn_upside_down: false,
        }],
        evolves_to: [
          {
            species: { name: 'venusaur', url: 'https://pokeapi.co/api/v2/pokemon-species/3/' },
            is_baby: false,
            evolution_details: [{
              trigger: { name: 'level-up', url: '' },
              min_level: 32, item: null, held_item: null, known_move: null,
              known_move_type: null, min_happiness: null, min_affection: null,
              time_of_day: '', location: null, gender: null,
              needs_overworld_rain: false, party_species: null, party_type: null,
              relative_physical_stats: null, trade_species: null, turn_upside_down: false,
            }],
            evolves_to: [],
          },
        ],
      },
    ],
  },
};

// ─── Type Response ────────────────────────────────────────────────────────────

export const mockGrassType: ApiTypeResponse = {
  id: 12,
  name: 'grass',
  pokemon: [
    { pokemon: { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' }, slot: 1 },
    { pokemon: { name: 'ivysaur', url: 'https://pokeapi.co/api/v2/pokemon/2/' }, slot: 1 },
    { pokemon: { name: 'venusaur', url: 'https://pokeapi.co/api/v2/pokemon/3/' }, slot: 1 },
  ],
};

export const mockFireType: ApiTypeResponse = {
  id: 10,
  name: 'fire',
  pokemon: [
    { pokemon: { name: 'charizard', url: 'https://pokeapi.co/api/v2/pokemon/6/' }, slot: 1 },
  ],
};

export const mockElectricType: ApiTypeResponse = {
  id: 13,
  name: 'electric',
  pokemon: [
    { pokemon: { name: 'pikachu', url: 'https://pokeapi.co/api/v2/pokemon/25/' }, slot: 1 },
  ],
};

// ─── Ability Response ─────────────────────────────────────────────────────────

export const mockOvergrowAbility: ApiAbilityResponse = {
  id: 65,
  name: 'overgrow',
  effect_entries: [
    {
      effect: 'When this Pokémon has 1/3 or less of its HP remaining, its grass-type moves inflict 1.5× as much regular damage.',
      short_effect: 'Strengthens grass moves to inflict 1.5× damage at 1/3 max HP or less.',
      language: { name: 'en' },
    },
  ],
  flavor_text_entries: [
    { flavor_text: 'Powers up Grass-type moves when the Pokémon\'s HP is low.', language: { name: 'en' } },
  ],
};
