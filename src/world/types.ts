// The World: everything that stands on the planet, as a plain list. No drawing in here.

export type Landmark = {
  title: string;
  drawing: string;
  line: string;
  page: string;
  tags: string[];
  /** When it went up: a year or a month. Without it, it only shows at Now. */
  since?: string;
  /** When it disappeared. Only landmarks on a past island have this. */
  until?: string;
  /** Leaves it out of the timeline's caption. */
  quiet: boolean;
};

/** Where an island sits. `lon` and `lat` are angles, like on a map. `size` is how far it reaches, also as an angle. */
export type Place = { lon: number; lat: number; size: number };

export type Island = Place & {
  id: string;
  name: string;
  colour: string;
  sign: string;
  /** A turning crane, for the island where things are being built. */
  crane: boolean;
  /** True for an island that only exists on the timeline. */
  past: boolean;
  landmarks: Landmark[];
};

export type World = {
  islands: Island[];
  threads: { says: string; pairs: [string, string][] };
};
