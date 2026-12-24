export interface KitInk {
  /** The page behind a piece */
  stage: string;
  surface: string;
  /** A surface lifted off another one */
  raised: string;
  ink: string;
  muted: string;
  faint: string;
  line: string;
  fill: string;
  shadow: string;
}

export type KitAccent = 'lime' | 'blue' | 'coral' | 'violet' | 'mint' | 'amber';

/** What a piece's `accent` takes: one of the kit's names, or any colour a style takes (`'#0F766E'`, `'rgb(15,118,110)'`). */
export type KitColor = KitAccent | (string & Record<never, never>);

/** An accent worked out: solid colours are always `#RRGGBB`, so a canvas or a shader can take them apart. */
export interface KitTones {
  color: string;
  /** What reads on it, at 4.5:1 or more */
  on: string;
  /** The light it throws */
  glow: string;
  /** A quiet wash of it, for a ground */
  soft: string;
}
