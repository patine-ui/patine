export const TOOL_STATUS = {
  /** Asked for and not started: it waits its turn, or for a yes. No mark */
  waiting: 'waiting',
  running: 'running',
  done: 'done',
  error: 'error',
} as const;

/** The row's sizes, in points; line heights are a share of the text's size. */
export const TOOL_LOOK = {
  radius: 12,
  paddingHorizontal: 10,
  paddingVertical: 8,
  gap: 10,
  tile: 28,
  tileRadius: 8,
  mark: 18,
  ring: 1.5,
  /** One turn of the ring, in ms */
  turn: 800,
  name: { fontSize: 12, lineHeight: 1.3 },
  result: { fontSize: 11, lineHeight: 1.4, above: 5, lines: 2 },
  /** How far under its place a result starts */
  arrive: 4,
} as const;
