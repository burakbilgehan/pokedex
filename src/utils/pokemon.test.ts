import {
  formatDexNumber,
  capitalize,
  formatPokemonName,
  extractIdFromUrl,
  getGenerationForId,
  getSpriteUrl,
} from './pokemon';
import type { PokemonSprites } from '../types';

/** Factory for creating PokemonSprites test data with sensible defaults. */
function createSprites(overrides: Partial<PokemonSprites> = {}): PokemonSprites {
  return {
    frontDefault: 'https://sprites/front-default.png',
    backDefault: 'https://sprites/back-default.png',
    frontShiny: 'https://sprites/front-shiny.png',
    backShiny: 'https://sprites/back-shiny.png',
    genIVFront: 'https://sprites/gen4-front.png',
    genIVBack: 'https://sprites/gen4-back.png',
    genIVFrontShiny: 'https://sprites/gen4-front-shiny.png',
    genIVBackShiny: 'https://sprites/gen4-back-shiny.png',
    ...overrides,
  };
}

describe('formatDexNumber', () => {
  it('should pad single-digit ids to 3 digits', () => {
    expect(formatDexNumber(1)).toBe('#001');
  });

  it('should pad double-digit ids to 3 digits', () => {
    expect(formatDexNumber(25)).toBe('#025');
  });

  it('should pad triple-digit ids to 3 digits', () => {
    expect(formatDexNumber(151)).toBe('#151');
  });

  it('should not pad ids with more than 3 digits', () => {
    expect(formatDexNumber(1025)).toBe('#1025');
  });

  it('should handle the boundary of 3-digit padding (100)', () => {
    expect(formatDexNumber(100)).toBe('#100');
  });

  it('should handle id 999 as three digits', () => {
    expect(formatDexNumber(999)).toBe('#999');
  });

  it('should handle id 1000 as four digits', () => {
    expect(formatDexNumber(1000)).toBe('#1000');
  });
});

describe('capitalize', () => {
  it('should capitalize the first letter of a lowercase string', () => {
    expect(capitalize('pikachu')).toBe('Pikachu');
  });

  it('should not change an already capitalized string', () => {
    expect(capitalize('Pikachu')).toBe('Pikachu');
  });

  it('should handle a single character string', () => {
    expect(capitalize('a')).toBe('A');
  });

  it('should handle an empty string', () => {
    expect(capitalize('')).toBe('');
  });

  it('should only capitalize the first character, leaving the rest unchanged', () => {
    expect(capitalize('bulbasaur')).toBe('Bulbasaur');
  });

  it('should handle all-uppercase strings by preserving the rest', () => {
    expect(capitalize('ABC')).toBe('ABC');
  });
});

describe('formatPokemonName', () => {
  it('should replace hyphens with spaces and capitalize each word', () => {
    expect(formatPokemonName('mr-mime')).toBe('Mr Mime');
  });

  it('should capitalize a single-word name', () => {
    expect(formatPokemonName('pikachu')).toBe('Pikachu');
  });

  it('should handle names with multiple hyphens', () => {
    expect(formatPokemonName('tapu-koko')).toBe('Tapu Koko');
  });

  it('should handle names with three parts', () => {
    expect(formatPokemonName('porygon-z')).toBe('Porygon Z');
  });

  it('should handle form names', () => {
    expect(formatPokemonName('charizard-mega-x')).toBe('Charizard Mega X');
  });

  it('should handle already capitalized input', () => {
    expect(formatPokemonName('Pikachu')).toBe('Pikachu');
  });
});

describe('extractIdFromUrl', () => {
  it('should extract id from a standard PokeAPI pokemon URL', () => {
    expect(extractIdFromUrl('https://pokeapi.co/api/v2/pokemon/25/')).toBe(25);
  });

  it('should extract id from a URL with trailing slash', () => {
    expect(extractIdFromUrl('https://pokeapi.co/api/v2/pokemon/1/')).toBe(1);
  });

  it('should extract id from a URL without trailing slash', () => {
    expect(extractIdFromUrl('https://pokeapi.co/api/v2/pokemon/150')).toBe(150);
  });

  it('should extract id from a species URL', () => {
    expect(
      extractIdFromUrl('https://pokeapi.co/api/v2/pokemon-species/25/')
    ).toBe(25);
  });

  it('should extract id from an evolution chain URL', () => {
    expect(
      extractIdFromUrl('https://pokeapi.co/api/v2/evolution-chain/10/')
    ).toBe(10);
  });

  it('should handle high ids', () => {
    expect(
      extractIdFromUrl('https://pokeapi.co/api/v2/pokemon/1025/')
    ).toBe(1025);
  });

  it('should handle id 1', () => {
    expect(
      extractIdFromUrl('https://pokeapi.co/api/v2/pokemon/1/')
    ).toBe(1);
  });
});

describe('getGenerationForId', () => {
  describe('Generation 1 (1-151)', () => {
    it('should return 1 for id 1 (Bulbasaur)', () => {
      expect(getGenerationForId(1)).toBe(1);
    });

    it('should return 1 for id 151 (Mew)', () => {
      expect(getGenerationForId(151)).toBe(1);
    });

    it('should return 1 for a mid-range Gen 1 id', () => {
      expect(getGenerationForId(25)).toBe(1);
    });
  });

  describe('Generation 2 (152-251)', () => {
    it('should return 2 for id 152 (Chikorita)', () => {
      expect(getGenerationForId(152)).toBe(2);
    });

    it('should return 2 for id 251 (Celebi)', () => {
      expect(getGenerationForId(251)).toBe(2);
    });
  });

  describe('Generation 3 (252-386)', () => {
    it('should return 3 for id 252 (Treecko)', () => {
      expect(getGenerationForId(252)).toBe(3);
    });

    it('should return 3 for id 386 (Deoxys)', () => {
      expect(getGenerationForId(386)).toBe(3);
    });
  });

  describe('Generation 4 (387-493)', () => {
    it('should return 4 for id 387 (Turtwig)', () => {
      expect(getGenerationForId(387)).toBe(4);
    });

    it('should return 4 for id 493 (Arceus)', () => {
      expect(getGenerationForId(493)).toBe(4);
    });
  });

  describe('Generation 5 (494-649)', () => {
    it('should return 5 for id 494 (Victini)', () => {
      expect(getGenerationForId(494)).toBe(5);
    });

    it('should return 5 for id 649 (Genesect)', () => {
      expect(getGenerationForId(649)).toBe(5);
    });
  });

  describe('Generation 6 (650-721)', () => {
    it('should return 6 for id 650 (Chespin)', () => {
      expect(getGenerationForId(650)).toBe(6);
    });

    it('should return 6 for id 721 (Volcanion)', () => {
      expect(getGenerationForId(721)).toBe(6);
    });
  });

  describe('Generation 7 (722-809)', () => {
    it('should return 7 for id 722 (Rowlet)', () => {
      expect(getGenerationForId(722)).toBe(7);
    });

    it('should return 7 for id 809 (Melmetal)', () => {
      expect(getGenerationForId(809)).toBe(7);
    });
  });

  describe('Generation 8 (810-905)', () => {
    it('should return 8 for id 810 (Grookey)', () => {
      expect(getGenerationForId(810)).toBe(8);
    });

    it('should return 8 for id 905 (Enamorus)', () => {
      expect(getGenerationForId(905)).toBe(8);
    });
  });

  describe('Generation 9 (906+)', () => {
    it('should return 9 for id 906 (Sprigatito)', () => {
      expect(getGenerationForId(906)).toBe(9);
    });

    it('should return 9 for id 1025', () => {
      expect(getGenerationForId(1025)).toBe(9);
    });
  });
});

describe('getSpriteUrl', () => {
  const sprites = createSprites();

  describe('Gen I-IV pokemon (id <= 493) - uses genIV sprites', () => {
    it('should return genIVFront for front, non-shiny', () => {
      const result = getSpriteUrl(1, sprites, 'front', false);

      expect(result).toBe('https://sprites/gen4-front.png');
    });

    it('should return genIVBack for back, non-shiny', () => {
      const result = getSpriteUrl(1, sprites, 'back', false);

      expect(result).toBe('https://sprites/gen4-back.png');
    });

    it('should return genIVFrontShiny for front, shiny', () => {
      const result = getSpriteUrl(1, sprites, 'front', true);

      expect(result).toBe('https://sprites/gen4-front-shiny.png');
    });

    it('should return genIVBackShiny for back, shiny', () => {
      const result = getSpriteUrl(1, sprites, 'back', true);

      expect(result).toBe('https://sprites/gen4-back-shiny.png');
    });

    it('should use genIV sprites for id at the boundary (493)', () => {
      const result = getSpriteUrl(493, sprites, 'front', false);

      expect(result).toBe('https://sprites/gen4-front.png');
    });

    it('should use genIV sprites for id 25 (Pikachu)', () => {
      const result = getSpriteUrl(25, sprites, 'front', false);

      expect(result).toBe('https://sprites/gen4-front.png');
    });
  });

  describe('Gen V+ pokemon (id > 493) - uses default sprites', () => {
    it('should return frontDefault for front, non-shiny', () => {
      const result = getSpriteUrl(494, sprites, 'front', false);

      expect(result).toBe('https://sprites/front-default.png');
    });

    it('should return backDefault for back, non-shiny', () => {
      const result = getSpriteUrl(494, sprites, 'back', false);

      expect(result).toBe('https://sprites/back-default.png');
    });

    it('should return frontShiny for front, shiny', () => {
      const result = getSpriteUrl(494, sprites, 'front', true);

      expect(result).toBe('https://sprites/front-shiny.png');
    });

    it('should return backShiny for back, shiny', () => {
      const result = getSpriteUrl(494, sprites, 'back', true);

      expect(result).toBe('https://sprites/back-shiny.png');
    });

    it('should use default sprites for high id (1025)', () => {
      const result = getSpriteUrl(1025, sprites, 'front', false);

      expect(result).toBe('https://sprites/front-default.png');
    });
  });

  describe('null sprite values', () => {
    it('should return null when genIV front sprite is null', () => {
      const nullSprites = createSprites({ genIVFront: null });

      const result = getSpriteUrl(25, nullSprites, 'front', false);

      expect(result).toBeNull();
    });

    it('should return null when genIV back sprite is null', () => {
      const nullSprites = createSprites({ genIVBack: null });

      const result = getSpriteUrl(25, nullSprites, 'back', false);

      expect(result).toBeNull();
    });

    it('should return null when genIV front shiny sprite is null', () => {
      const nullSprites = createSprites({ genIVFrontShiny: null });

      const result = getSpriteUrl(25, nullSprites, 'front', true);

      expect(result).toBeNull();
    });

    it('should return null when genIV back shiny sprite is null', () => {
      const nullSprites = createSprites({ genIVBackShiny: null });

      const result = getSpriteUrl(25, nullSprites, 'back', true);

      expect(result).toBeNull();
    });

    it('should return null when default front sprite is null for gen V+', () => {
      const nullSprites = createSprites({ frontDefault: null });

      const result = getSpriteUrl(500, nullSprites, 'front', false);

      expect(result).toBeNull();
    });

    it('should return null when default back sprite is null for gen V+', () => {
      const nullSprites = createSprites({ backDefault: null });

      const result = getSpriteUrl(500, nullSprites, 'back', false);

      expect(result).toBeNull();
    });

    it('should return null when shiny front sprite is null for gen V+', () => {
      const nullSprites = createSprites({ frontShiny: null });

      const result = getSpriteUrl(500, nullSprites, 'front', true);

      expect(result).toBeNull();
    });

    it('should return null when shiny back sprite is null for gen V+', () => {
      const nullSprites = createSprites({ backShiny: null });

      const result = getSpriteUrl(500, nullSprites, 'back', true);

      expect(result).toBeNull();
    });

    it('should handle all sprites being null', () => {
      const allNullSprites = createSprites({
        frontDefault: null,
        backDefault: null,
        frontShiny: null,
        backShiny: null,
        genIVFront: null,
        genIVBack: null,
        genIVFrontShiny: null,
        genIVBackShiny: null,
      });

      expect(getSpriteUrl(1, allNullSprites, 'front', false)).toBeNull();
      expect(getSpriteUrl(500, allNullSprites, 'front', false)).toBeNull();
    });
  });

  describe('boundary between genIV and default sprites', () => {
    it('should use genIV for id 493 (last Gen IV pokemon)', () => {
      const result = getSpriteUrl(493, sprites, 'front', false);

      expect(result).toBe('https://sprites/gen4-front.png');
    });

    it('should use default for id 494 (first Gen V pokemon)', () => {
      const result = getSpriteUrl(494, sprites, 'front', false);

      expect(result).toBe('https://sprites/front-default.png');
    });
  });
});
