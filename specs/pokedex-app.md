# Pokedex Web Application — Diamond/Pearl DS Edition

## Status
done

## Metadata
- **Created**: 2026-02-22
- **Updated**: 2026-02-22
- **Author**: User

## Problem
There's no web-based Pokedex that authentically recreates the Nintendo DS experience of Pokemon Diamond/Pearl while providing comprehensive, up-to-date Pokemon data. Existing Pokedex apps either use modern artwork with generic UI or are outdated. We need a web Pokedex that feels like you're actually navigating a DS-era Pokemon game — with pixel sprites, D-pad navigation, satisfying selection feedback, and the full Feb 2026 dataset including evolution chains, mega evolutions, regional variants, and alternate forms.

## Solution
A React + Redux web application styled after Pokemon Diamond/Pearl's UI aesthetic. Uses a single full-width screen layout with DS-era visual design (dark blue gradients, pixel borders, DS-style selection indicators). Supports full keyboard D-pad navigation (arrow keys + Enter/Escape) while remaining fully clickable with mouse. Features a slide-in detail drawer that pushes the list aside, evolution chain visualization (full tree for branching like Eevee), and form/variant switching within the drawer. All 1,025 Pokemon species from PokeAPI v2.

## Acceptance Criteria

### Core List & Navigation
- [x] AC1: App renders a scrollable/paginated list of all 1,025 Pokemon species, each showing national dex number (formatted as #001), name, type badge(s), and a sprite image
- [x] AC2: The list supports keyboard navigation: Arrow Up/Down moves the active selection through the list, with a visible DS-style blinking/pulsing indicator on the currently focused item. The focused item is also clickable with mouse.
- [x] AC3: Pressing Enter (A-button) on a focused Pokemon opens a detail drawer that slides in from the right, pushing/shrinking the list to the left to make room. Pressing Escape (B-button) closes the drawer and restores the list. The list preserves scroll position when the drawer opens/closes.

### Detail Drawer
- [x] AC4: The detail drawer displays: sprite (front/back toggle, normal/shiny toggle), type badges, base stats (HP, Attack, Defense, Sp.Atk, Sp.Def, Speed) as visual bars with numeric values, height, weight, abilities, species category, and a Pokedex flavor text entry
- [x] AC5: The detail drawer shows the Pokemon's full evolution chain as a visual tree/flow. For linear chains (e.g., Bulbasaur -> Ivysaur -> Venusaur) it shows a horizontal flow. For branching chains (e.g., Eevee with 8 eeveelutions) it shows a full tree with all branches. When viewing an evolved form (e.g., Vaporeon), only the path back to Eevee is shown, but when viewing Eevee itself, all 8 branches are displayed. Evolution conditions (level, item, trade, etc.) are shown on the arrows. Clicking an evolution stage navigates to that Pokemon.
- [x] AC6: For Pokemon with alternate forms (Mega Evolutions, Gigantamax, regional variants like Alolan/Galarian/Hisuian/Paldean), the drawer shows tabs/selector to switch between forms, updating sprites and stats accordingly.

### Search & Filtering
- [x] AC7: A search bar filters the Pokemon list by name or national dex number in real-time (debounced, <300ms perceived latency). Search is accessible via keyboard (pressing a letter key starts search).
- [x] AC8: Pokemon can be filtered by type (18 types) — multiple type selections use AND logic (e.g., Fire + Flying shows only Pokemon that are both Fire AND Flying like Charizard, Moltres)
- [x] AC9: Pokemon can be filtered by generation (Gen I through Gen IX) — selecting a generation shows only Pokemon introduced in that generation

### DS Aesthetic & Feedback
- [x] AC10: The UI authentically evokes Nintendo DS Diamond/Pearl: dark blue-gray gradient backgrounds, pixel-art styled borders/frames, a pixel/monospace font, type badges with canonical Pokemon type colors, and DS-style window chrome (rounded corners with dark outlines, inner shadows)
- [x] AC11: Interactive DS-style feedback: the currently focused list item has a blinking/pulsing indicator (like the DS cursor), the selected/active option has a gentle bobbing (up-down oscillation) animation, and transitions between screens/states use DS-era slide/fade animations
- [x] AC12: Pokemon #1-493 display Gen IV Diamond/Pearl sprites from PokeAPI; Pokemon #494+ display their default sprite with CSS image-rendering: pixelated and downscaled resolution to approximate pixel-art style

### Data & State Management
- [x] AC13: All Pokemon data (list, details, species, evolution chains, forms) is fetched from PokeAPI v2 and cached in Redux store via RTK Query to avoid redundant network requests
- [x] AC14: The app handles loading states (DS-themed skeleton/spinner), error states (retry option), and empty states (no results found message) gracefully, all styled consistently with the DS theme

### Build & Quality
- [x] AC15: The application builds without errors (npm run build) and all tests pass (npm test). Test suite covers at minimum: Redux store/slices, API integration with mocked responses, keyboard navigation, drawer open/close behavior, search filtering logic, and type/generation filter logic.

## Technical Approach
- **Framework**: React 18+ with TypeScript, Vite as bundler
- **State Management**: Redux Toolkit (RTK) with RTK Query for PokeAPI caching
- **Routing**: React Router v6 — list view `/`, detail via drawer (URL updates to `/pokemon/:id` for shareability)
- **Styling**: CSS Modules with custom DS theme variables (colors, borders, fonts). Pixel font via Google Fonts "Press Start 2P"
- **API**: PokeAPI v2 (https://pokeapi.co/api/v2/)
- **Sprites**: Gen IV Diamond/Pearl sprites for #1-493, pixelated CSS filter for #494+
- **Keyboard Navigation**: Custom hook (useKeyboardNav) managing focus state in Redux
- **Animations**: CSS animations for blink/pulse indicator, CSS transitions for drawer slide, CSS keyframes for bobbing effect
- **Virtualization**: react-window for 1,025 item list
- **Testing**: Vitest + React Testing Library + MSW (Mock Service Worker) for API mocking

## Files to Create/Modify
See architecture document — ~65 files across src/api, src/store, src/types, src/theme, src/features, src/components, src/hooks, src/utils, src/test

## Dependencies
- React 18+, React DOM
- Redux Toolkit, React-Redux, RTK Query
- React Router v6
- react-window (list virtualization)
- TypeScript, Vite
- Vitest, @testing-library/react, @testing-library/jest-dom, @testing-library/user-event
- MSW (Mock Service Worker) for API mocking
- Press Start 2P font (Google Fonts)

## Out of Scope
- Favorites / bookmarking functionality
- User authentication
- Move lists / learnsets
- Pokemon cries / audio
- Offline/PWA support
- Server-side rendering
- Multi-language support
- Mobile-native app
- Competitive team builder
- Physical DS dual-screen simulation (using single screen layout)

## Open Questions
_None — all key decisions resolved during assessment._
