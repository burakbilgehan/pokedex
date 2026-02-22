import { http, HttpResponse } from 'msw';
import {
  mockPokemonListResponse,
  mockPokemonById,
  mockPokemonByName,
  mockSpeciesById,
  mockEvolutionChain1,
  mockGrassType,
  mockFireType,
  mockElectricType,
  mockOvergrowAbility,
} from './data';

const BASE = 'https://pokeapi.co/api/v2';

export const handlers = [
  // GET /pokemon?limit=...&offset=...
  http.get(`${BASE}/pokemon`, ({ request }) => {
    const url = new URL(request.url);
    const limit = url.searchParams.get('limit');
    if (limit) {
      return HttpResponse.json(mockPokemonListResponse);
    }
    return new HttpResponse(null, { status: 404 });
  }),

  // GET /pokemon/:idOrName (matches both numeric id and string name)
  http.get(`${BASE}/pokemon/:idOrName`, ({ params }) => {
    const { idOrName } = params;
    const asNumber = Number(idOrName);

    if (!Number.isNaN(asNumber) && mockPokemonById[asNumber]) {
      return HttpResponse.json(mockPokemonById[asNumber]);
    }
    if (typeof idOrName === 'string' && mockPokemonByName[idOrName]) {
      return HttpResponse.json(mockPokemonByName[idOrName]);
    }
    return new HttpResponse(null, { status: 404 });
  }),

  // GET /pokemon-species/:id
  http.get(`${BASE}/pokemon-species/:id`, ({ params }) => {
    const id = Number(params.id);
    if (mockSpeciesById[id]) {
      return HttpResponse.json(mockSpeciesById[id]);
    }
    return new HttpResponse(null, { status: 404 });
  }),

  // GET /evolution-chain/:id
  http.get(`${BASE}/evolution-chain/:id`, ({ params }) => {
    const id = Number(params.id);
    if (id === 1) {
      return HttpResponse.json(mockEvolutionChain1);
    }
    return new HttpResponse(null, { status: 404 });
  }),

  // GET /type/:name
  http.get(`${BASE}/type/:name`, ({ params }) => {
    const typeMap: Record<string, typeof mockGrassType> = {
      grass: mockGrassType,
      fire: mockFireType,
      electric: mockElectricType,
    };
    const name = params.name as string;
    if (typeMap[name]) {
      return HttpResponse.json(typeMap[name]);
    }
    return new HttpResponse(null, { status: 404 });
  }),

  // GET /ability/:name
  http.get(`${BASE}/ability/:name`, ({ params }) => {
    const name = params.name as string;
    if (name === 'overgrow') {
      return HttpResponse.json(mockOvergrowAbility);
    }
    return new HttpResponse(null, { status: 404 });
  }),
];
