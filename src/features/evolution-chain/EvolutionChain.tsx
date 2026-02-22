import type { EvolutionNode as EvolutionNodeType, EvolutionEdge } from '../../types';
import { useGetEvolutionChainQuery, useGetPokemonByIdQuery } from '../../store/pokemonApi';
import { selectPokemon } from '../../store/uiSlice';
import { useAppDispatch } from '../../hooks/useStore';
import { Sprite } from '../../components/Sprite';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { formatPokemonName } from '../../utils/pokemon';
import styles from './EvolutionChain.module.css';

interface EvolutionChainProps {
  chainId: number;
  currentSpeciesId?: number;
}

export function EvolutionChain({ chainId, currentSpeciesId }: EvolutionChainProps) {
  const { data: chain, isLoading, isError } = useGetEvolutionChainQuery(chainId);

  if (isLoading) {
    return <LoadingSpinner text="Loading evolution chain..." />;
  }

  if (isError || !chain) {
    return <div className={styles.error}>Failed to load evolution chain.</div>;
  }

  const isSingleStage = chain.evolvesTo.length === 0;
  if (isSingleStage) {
    return (
      <div className={styles.container}>
        <h3 className={styles.title}>Evolution</h3>
        <p className={styles.singleStage}>Does not evolve</p>
      </div>
    );
  }

  const isBranching = hasBranching(chain);

  // If viewing an evolved form (not the root), prune to show only the path
  // from root to the current Pokemon. If viewing the root, show all branches.
  const isRoot = !currentSpeciesId || chain.speciesId === currentSpeciesId;

  if (isBranching && !isRoot) {
    // Find the path from root to the current species
    const path = findPathToSpecies(chain, currentSpeciesId);
    if (path) {
      return (
        <div className={styles.container}>
          <h3 className={styles.title}>Evolution</h3>
          <LinearChain root={pathToLinearTree(path)} />
        </div>
      );
    }
  }

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Evolution</h3>
      {isBranching ? (
        <BranchingChain root={chain} />
      ) : (
        <LinearChain root={chain} />
      )}
    </div>
  );
}

/**
 * Check if any node in the tree has more than one child,
 * which means the chain branches (e.g. Eevee).
 */
function hasBranching(node: EvolutionNodeType): boolean {
  if (node.evolvesTo.length > 1) return true;
  return node.evolvesTo.some((edge) => hasBranching(edge.node));
}

/**
 * Flatten a linear chain (no branching) into an ordered list of nodes + edges.
 */
function flattenLinearChain(root: EvolutionNodeType): { nodes: EvolutionNodeType[]; edges: EvolutionEdge[] } {
  const nodes: EvolutionNodeType[] = [root];
  const edges: EvolutionEdge[] = [];
  let current = root;

  while (current.evolvesTo.length === 1) {
    const edge = current.evolvesTo[0];
    edges.push(edge);
    nodes.push(edge.node);
    current = edge.node;
  }

  return { nodes, edges };
}

/** Render a straight horizontal chain: A → B → C */
function LinearChain({ root }: { root: EvolutionNodeType }) {
  const { nodes, edges } = flattenLinearChain(root);

  return (
    <div className={styles.chain}>
      {nodes.map((node, index) => (
        <span key={node.speciesId} style={{ display: 'contents' }}>
          <EvolutionNodeCard node={node} />
          {index < edges.length && <Arrow label={edges[index].method.displayText} />}
        </span>
      ))}
    </div>
  );
}

/**
 * Collect all leaf-to-root paths for branching trees.
 * Each branch is rendered as: root → ... → leaf.
 */
function collectBranches(root: EvolutionNodeType): { nodes: EvolutionNodeType[]; edges: EvolutionEdge[] }[] {
  const branches: { nodes: EvolutionNodeType[]; edges: EvolutionEdge[] }[] = [];

  function walk(node: EvolutionNodeType, pathNodes: EvolutionNodeType[], pathEdges: EvolutionEdge[]) {
    const currentPathNodes = [...pathNodes, node];

    if (node.evolvesTo.length === 0) {
      branches.push({ nodes: currentPathNodes, edges: pathEdges });
      return;
    }

    for (const edge of node.evolvesTo) {
      walk(edge.node, currentPathNodes, [...pathEdges, edge]);
    }
  }

  walk(root, [], []);
  return branches;
}

/**
 * Find the path from root to a target species in the evolution tree.
 * Returns an array of { node, edge } pairs representing the path,
 * or null if the species is not found.
 */
function findPathToSpecies(
  root: EvolutionNodeType,
  targetId: number
): { nodes: EvolutionNodeType[]; edges: EvolutionEdge[] } | null {
  if (root.speciesId === targetId) {
    return { nodes: [root], edges: [] };
  }

  for (const edge of root.evolvesTo) {
    const subPath = findPathToSpecies(edge.node, targetId);
    if (subPath) {
      return {
        nodes: [root, ...subPath.nodes],
        edges: [edge, ...subPath.edges],
      };
    }
  }

  return null;
}

/**
 * Convert a path (array of nodes + edges) into a linear EvolutionNode tree
 * suitable for rendering with LinearChain.
 */
function pathToLinearTree(path: { nodes: EvolutionNodeType[]; edges: EvolutionEdge[] }): EvolutionNodeType {
  const { nodes, edges } = path;
  // Build from the end backwards
  let current: EvolutionNodeType = { ...nodes[nodes.length - 1], evolvesTo: [] };

  for (let i = nodes.length - 2; i >= 0; i--) {
    current = {
      ...nodes[i],
      evolvesTo: [{ ...edges[i], node: current }],
    };
  }

  return current;
}

/** Render a branching tree: each branch as its own row */
function BranchingChain({ root }: { root: EvolutionNodeType }) {
  const branches = collectBranches(root);

  return (
    <div className={styles.branchContainer}>
      {branches.map((branch, branchIndex) => (
        <div key={branchIndex} className={styles.branchRow}>
          {branch.nodes.map((node, nodeIndex) => (
            <span key={node.speciesId} style={{ display: 'contents' }}>
              <EvolutionNodeCard node={node} />
              {nodeIndex < branch.edges.length && (
                <Arrow label={branch.edges[nodeIndex].method.displayText} />
              )}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

/** A clickable card showing a Pokemon sprite + name */
function EvolutionNodeCard({ node }: { node: EvolutionNodeType }) {
  const dispatch = useAppDispatch();
  const { data: pokemon } = useGetPokemonByIdQuery(node.speciesId);

  const spriteUrl = pokemon
    ? node.speciesId <= 493
      ? pokemon.sprites.genIVFront
      : pokemon.sprites.frontDefault
    : null;

  const handleClick = () => {
    dispatch(selectPokemon(node.speciesId));
  };

  return (
    <button
      className={styles.node}
      onClick={handleClick}
      type="button"
      aria-label={`View ${formatPokemonName(node.speciesName)}`}
    >
      <Sprite
        src={spriteUrl}
        alt={formatPokemonName(node.speciesName)}
        size={64}
      />
      <span className={styles.nodeName}>
        {formatPokemonName(node.speciesName)}
      </span>
    </button>
  );
}

/** Arrow with condition label between evolution nodes */
function Arrow({ label }: { label: string }) {
  return (
    <div className={styles.arrow}>
      <span className={styles.arrowLine} aria-hidden="true">
        ―▸
      </span>
      {label && <span className={styles.arrowLabel}>{label}</span>}
    </div>
  );
}
