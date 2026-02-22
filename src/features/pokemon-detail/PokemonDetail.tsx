import { useState } from 'react';
import { useAppSelector, useAppDispatch } from '../../hooks/useStore';
import { closeDrawer, toggleSpriteView, toggleSpriteShiny, setActiveForm } from '../../store/uiSlice';
import { useGetPokemonByIdQuery, useGetPokemonSpeciesQuery, useGetPokemonByNameQuery, useGetAbilityDetailQuery } from '../../store/pokemonApi';
import { formatDexNumber, formatPokemonName, getSpriteUrl } from '../../utils/pokemon';
import { DSFrame } from '../../components/DSFrame';
import { Sprite } from '../../components/Sprite';
import { TypeBadge } from '../../components/TypeBadge';
import { StatBar } from '../../components/StatBar';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ErrorMessage } from '../../components/ErrorMessage';
import { EvolutionChain } from '../evolution-chain';
import type { PokemonAbility, PokemonDetail as PokemonDetailType } from '../../types';

import styles from './PokemonDetail.module.css';

function AlternateFormSprite({ name, isActive, onSelect }: { name: string; isActive: boolean; onSelect: () => void }) {
  const { data } = useGetPokemonByNameQuery(name);

  if (!data) return null;

  const spriteUrl = data.sprites.frontDefault;

  return (
    <button
      type="button"
      className={`${styles.formTab} ${isActive ? styles.formTabActive : ''}`}
      onClick={onSelect}
    >
      <Sprite src={spriteUrl} alt={formatPokemonName(name)} size={48} />
      <span className={styles.formTabLabel}>{formatPokemonName(name)}</span>
    </button>
  );
}

function SpriteSection({ defaultPokemon, activeFormName }: { defaultPokemon: PokemonDetailType; activeFormName: string | null }) {
  const dispatch = useAppDispatch();
  const { spriteView, spriteShiny } = useAppSelector((s) => s.ui);
  const { data: formData, isLoading: formLoading } = useGetPokemonByNameQuery(activeFormName!, {
    skip: activeFormName === null,
  });

  const pokemon = (activeFormName && formData) ? formData : defaultPokemon;
  const spriteUrl = getSpriteUrl(pokemon.id, pokemon.sprites, spriteView, spriteShiny);
  const isLoadingForm = activeFormName !== null && formLoading;

  return (
    <>
      <div className={styles.spriteArea}>
        {isLoadingForm ? (
          <LoadingSpinner text="Loading form..." />
        ) : (
          <>
            <div className={styles.spriteContainer}>
              <Sprite
                src={spriteUrl}
                alt={formatPokemonName(pokemon.name)}
                size={180}
              />
            </div>
            <div className={styles.spriteControls}>
              <button
                type="button"
                className={`${styles.spriteToggle} ${spriteView === 'back' ? styles.spriteToggleActive : ''}`}
                onClick={() => dispatch(toggleSpriteView())}
              >
                {spriteView === 'front' ? 'BACK' : 'FRONT'}
              </button>
              <button
                type="button"
                className={`${styles.spriteToggle} ${spriteShiny ? styles.spriteToggleActive : ''}`}
                onClick={() => dispatch(toggleSpriteShiny())}
              >
                {spriteShiny ? '★ SHINY' : 'SHINY'}
              </button>
            </div>
          </>
        )}
      </div>

      {/* Types - from active form or default */}
      <div className={styles.typesRow}>
        {pokemon.types.map((type) => (
          <TypeBadge key={type} type={type} />
        ))}
      </div>
    </>
  );
}

function StatsSection({ defaultPokemon, activeFormName }: { defaultPokemon: PokemonDetailType; activeFormName: string | null }) {
  const { data: formData } = useGetPokemonByNameQuery(activeFormName!, {
    skip: activeFormName === null,
  });

  const stats = (activeFormName && formData) ? formData.stats : defaultPokemon.stats;

  return (
    <DSFrame title="BASE STATS">
      <div className={styles.statsSection}>
        {stats.map((stat) => (
          <StatBar key={stat.name} name={stat.name} value={stat.value} />
        ))}
      </div>
    </DSFrame>
  );
}

function AbilityChip({ ability }: { ability: PokemonAbility }) {
  const [expanded, setExpanded] = useState(false);
  const { data, isLoading } = useGetAbilityDetailQuery(ability.name, { skip: !expanded });

  return (
    <div className={styles.abilityChipWrapper}>
      <button
        type="button"
        className={`${styles.abilityChip} ${expanded ? styles.abilityChipExpanded : ''}`}
        onClick={() => setExpanded(!expanded)}
      >
        {formatPokemonName(ability.name)}
        {ability.isHidden && <span className={styles.hiddenBadge}>(Hidden)</span>}
        <span className={styles.expandIcon}>{expanded ? '▲' : '▼'}</span>
      </button>
      <div className={`${styles.abilityDescription} ${expanded ? styles.abilityDescriptionOpen : ''}`}>
        {isLoading ? 'Loading...' : data?.description ?? ''}
      </div>
    </div>
  );
}

function PokemonDetailContent({ id }: { id: number }) {
  const dispatch = useAppDispatch();
  const { activeFormId } = useAppSelector((s) => s.ui);

  const {
    data: pokemon,
    isLoading: pokemonLoading,
    isError: pokemonError,
    refetch: refetchPokemon,
  } = useGetPokemonByIdQuery(id);

  const {
    data: species,
    isLoading: speciesLoading,
    isError: speciesError,
    refetch: refetchSpecies,
  } = useGetPokemonSpeciesQuery(id);

  const isLoading = pokemonLoading || speciesLoading;
  const isError = pokemonError || speciesError;

  if (isLoading) {
    return (
      <div className={styles.stateContainer}>
        <LoadingSpinner text="Loading data..." />
      </div>
    );
  }

  if (isError || !pokemon) {
    return (
      <div className={styles.stateContainer}>
        <ErrorMessage
          message="Failed to load Pokemon data."
          onRetry={() => {
            refetchPokemon();
            refetchSpecies();
          }}
        />
      </div>
    );
  }

  const heightInMeters = (pokemon.height / 10).toFixed(1);
  const weightInKg = (pokemon.weight / 10).toFixed(1);

  // Alternate forms (mega, gmax, regional variants)
  const varieties = species?.varieties ?? [];
  const alternateForms = varieties.filter((v) => !v.isDefault);
  const hasAlternateForms = alternateForms.length > 0;

  // Determine which form is being viewed
  const activeForm = activeFormId !== null
    ? alternateForms.find((v) => v.id === activeFormId)
    : null;
  const activeFormName = activeForm?.name ?? null;

  return (
    <div className={styles.body}>
      {/* Sprite area - always same height */}
      <SpriteSection
        defaultPokemon={pokemon}
        activeFormName={activeFormName}
      />

      {/* Alternate forms selector */}
      {hasAlternateForms && (
        <DSFrame title="FORMS">
          <div className={styles.formTabs}>
            <button
              type="button"
              className={`${styles.formTab} ${activeFormId === null ? styles.formTabActive : ''}`}
              onClick={() => dispatch(setActiveForm(null))}
            >
              <Sprite src={pokemon.sprites.frontDefault} alt="Default" size={48} />
              <span className={styles.formTabLabel}>Default</span>
            </button>
            {alternateForms.map((form) => (
              <AlternateFormSprite
                key={form.id}
                name={form.name}
                isActive={activeFormId === form.id}
                onSelect={() => dispatch(setActiveForm(form.id))}
              />
            ))}
          </div>
        </DSFrame>
      )}

      {/* Species genus - always from species */}
      {species?.genus && (
        <p className={styles.genus}>{species.genus}</p>
      )}

      {/* Profile - always from default pokemon data */}
      <DSFrame title="PROFILE">
        <div className={styles.physicalRow}>
          <div className={styles.physicalItem}>
            <span className={styles.physicalLabel}>Height</span>
            <span className={styles.physicalValue}>{heightInMeters} m</span>
          </div>
          <div className={styles.physicalItem}>
            <span className={styles.physicalLabel}>Weight</span>
            <span className={styles.physicalValue}>{weightInKg} kg</span>
          </div>
        </div>
      </DSFrame>

      {/* Stats - from active form or default */}
      <StatsSection
        defaultPokemon={pokemon}
        activeFormName={activeFormName}
      />

      {/* Abilities with expandable descriptions */}
      <DSFrame title="ABILITIES">
        <div className={styles.abilitiesList}>
          {pokemon.abilities.map((ability) => (
            <AbilityChip key={ability.name} ability={ability} />
          ))}
        </div>
      </DSFrame>

      {/* Evolution chain - always visible */}
      {species?.evolutionChainId && (
        <EvolutionChain chainId={species.evolutionChainId} currentSpeciesId={id} />
      )}

      {/* Description - always visible */}
      {species?.flavorText && (
        <DSFrame title="DESCRIPTION">
          <p className={styles.flavorText}>{species.flavorText}</p>
        </DSFrame>
      )}
    </div>
  );
}

export function PokemonDetail() {
  const dispatch = useAppDispatch();
  const { drawerOpen, selectedPokemonId } = useAppSelector((s) => s.ui);

  const { data: pokemon } = useGetPokemonByIdQuery(selectedPokemonId!, {
    skip: selectedPokemonId === null,
  });

  if (!drawerOpen || selectedPokemonId === null) {
    return null;
  }

  const displayName = pokemon
    ? formatPokemonName(pokemon.name)
    : `Pokemon ${selectedPokemonId}`;

  return (
    <aside className={styles.drawer} aria-label="Pokemon detail">
      <div className={styles.dragHandle} />
      <div className={styles.titleBar}>
        <div className={styles.titleInfo}>
          <span className={styles.dexNumber}>
            {formatDexNumber(selectedPokemonId)}
          </span>
          <h2 className={styles.pokemonName}>{displayName}</h2>
        </div>
        <button
          type="button"
          className={styles.closeButton}
          onClick={() => dispatch(closeDrawer())}
          aria-label="Close detail drawer"
        >
          ✕
        </button>
      </div>
      <PokemonDetailContent id={selectedPokemonId} />
    </aside>
  );
}
