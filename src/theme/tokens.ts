/**
 * Immutable Alpine Wordcraft design tokens mirrored verbatim from
 * designs/alpine_wordcraft_design_system.md.
 *
 * Shared by the HTML5 Canvas 2D wheel renderer so Canvas visuals
 * strictly adhere to the Tailwind v4 CSS theme without drift.
 */
export const ALPINE_COLORS = {
  goldAccent: '#F6BE39',
  onGoldAccent: '#261A00',
  goldContainer: '#5C4300',
  onGoldContainer: '#FFDFA0',
  woodTile: '#835425',
  onWoodTile: '#FFFFFF',
  woodTileEdge: '#4C2700',
  forestTile: '#1E4D3B',
  onForestTile: '#FFFFFF',
  unsolvedTile: '#111412',
  onUnsolvedTile: '#E2E3E0',
  scrimDark: '#0C0F0D',
  scrimLight: '#F9FAF6',
  lightPrimary: '#013626',
  darkSecondaryContainer: '#683D0F',
  darkError: '#FFB4AB',
  lightError: '#BA1A1A',
  shadow: '#000000',
} as const;

export const ALPINE_TYPOGRAPHY = {
  tileFontFamily: '"Hubot Sans Variable", "Hubot Sans", sans-serif',
  tileFontWeight: 700,
  tileMdPx: 22,
  tileLgPx: 28,
} as const;

export const ALPINE_WHEEL_STYLE = {
  connectorStrokeColor: ALPINE_COLORS.goldAccent,
  connectorStrokeWidth: 6,
  connectorOpacity: 0.9,
  restingFill: ALPINE_COLORS.woodTile,
  restingText: ALPINE_COLORS.onWoodTile,
  restingTopHighlight: 'rgba(255, 255, 255, 0.25)',
  selectedFill: ALPINE_COLORS.goldAccent,
  selectedText: ALPINE_COLORS.onGoldAccent,
  selectedTopHighlight: 'rgba(255, 255, 255, 0.40)',
  bevelColor: ALPINE_COLORS.woodTileEdge,
  bevelDepthPx: 4,
  selectedScale: 1.05,
  nodeShadowColor: 'rgba(0, 0, 0, 0.35)',
  nodeShadowBlur: 12,
  nodeShadowOffsetY: 4,
  transitionDurationMs: 100,
  shuffleDurationMs: 240,
} as const;
