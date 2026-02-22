import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  ApiPokemonListResponse,
  ApiPokemonResponse,
  ApiPokemonSpeciesResponse,
  ApiEvolutionChainResponse,
  ApiTypeResponse,
  ApiAbilityResponse,
} from '../api/types';
import type { PokemonSummary, PokemonDetail, PokemonSpeciesDetail, EvolutionNode } from '../types';
import { extractIdFromUrl, mapApiPokemonToDetail, mapApiSpeciesToDetail, mapEvolutionChain } from '../utils';
import { TOTAL_POKEMON } from '../utils/constants';

export const pokemonApi = createApi({
  reducerPath: 'pokemonApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://pokeapi.co/api/v2/' }),
  endpoints: (builder) => ({
    // Fetch all pokemon names + ids (single request for the full list)
    getAllPokemon: builder.query<PokemonSummary[], void>({
      query: () => `pokemon?limit=${TOTAL_POKEMON}&offset=0`,
      transformResponse: (response: ApiPokemonListResponse): PokemonSummary[] =>
        response.results.map((p) => ({
          id: extractIdFromUrl(p.url),
          name: p.name,
        })),
    }),

    // Fetch single pokemon detail
    getPokemonById: builder.query<PokemonDetail, number>({
      query: (id) => `pokemon/${id}`,
      transformResponse: (response: ApiPokemonResponse): PokemonDetail =>
        mapApiPokemonToDetail(response),
    }),

    // Fetch pokemon species detail
    getPokemonSpecies: builder.query<PokemonSpeciesDetail, number>({
      query: (id) => `pokemon-species/${id}`,
      transformResponse: (response: ApiPokemonSpeciesResponse): PokemonSpeciesDetail =>
        mapApiSpeciesToDetail(response),
    }),

    // Fetch evolution chain
    getEvolutionChain: builder.query<EvolutionNode, number>({
      query: (id) => `evolution-chain/${id}`,
      transformResponse: (response: ApiEvolutionChainResponse): EvolutionNode =>
        mapEvolutionChain(response.chain),
    }),

    // Fetch a pokemon by name (for alternate forms)
    getPokemonByName: builder.query<PokemonDetail, string>({
      query: (name) => `pokemon/${name}`,
      transformResponse: (response: ApiPokemonResponse): PokemonDetail =>
        mapApiPokemonToDetail(response),
    }),

    // Fetch all pokemon IDs belonging to a type (for type filtering)
    getTypeDetail: builder.query<number[], string>({
      query: (name) => `type/${name}`,
      transformResponse: (response: ApiTypeResponse): number[] =>
        response.pokemon.map((entry) => extractIdFromUrl(entry.pokemon.url)),
    }),

    // Fetch ability detail (description)
    getAbilityDetail: builder.query<{ name: string; description: string }, string>({
      query: (name) => `ability/${name}`,
      transformResponse: (response: ApiAbilityResponse) => {
        const entry = response.effect_entries.find((e) => e.language.name === 'en');
        const flavor = response.flavor_text_entries.find((e) => e.language.name === 'en');
        return {
          name: response.name,
          description: entry?.short_effect ?? flavor?.flavor_text ?? 'No description available.',
        };
      },
    }),
  }),
});

export const {
  useGetAllPokemonQuery,
  useGetPokemonByIdQuery,
  useGetPokemonSpeciesQuery,
  useGetEvolutionChainQuery,
  useGetPokemonByNameQuery,
  useGetTypeDetailQuery,
  useGetAbilityDetailQuery,
} = pokemonApi;
