// What every part of the planet shares: where it is on the screen, and how a dot is described.
import { turner, type Turn, type Vec } from './sphere.ts';

/** Where the planet is on the screen, how big it is, and how it's turned. */
export type View = Turn & { x: number; y: number; radius: number };

export type Colour = [red: number, green: number, blue: number];

/** From the way a colour is written in words to three numbers. */
export const colourOf = (hex: string): Colour => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Colour;

/** One dot on the screen. A dot nobody can see keeps `alpha` at 0. */
export type Spot = {
  x: number;
  y: number;
  size: number;
  alpha: number;
  /** 0 is as pale as the sea, 1 is as dark as the headline. */
  shade: number;
  /** 1 draws only the edge. */
  hollow: number;
  /** A colour on top of the shade, and how much of it. */
  tint: Colour;
  strength: number;
};

/** A dot is a rule: given the scene right now, it says where it is and how it looks. */
export type Dot = (spot: Spot, scene: Scene) => void;

export class Scene {
  /** Seconds since the start. It stands still while motion is paused. */
  time = 0;
  moving = true;
  width = 0;
  height = 0;
  view: View = { x: 0, y: 0, radius: 1, yaw: 0, tilt: 0 };
  /** Turns a place on the planet the way it's turned now. */
  turn: (p: Vec) => Vec = (p) => p;
  private step = 0;

  /** Starts a new frame. `seconds` is how long the last one took. */
  next(seconds: number) {
    this.moving = document.documentElement.dataset.motion !== 'off';
    this.step = Math.min(0.05, seconds);
    if (this.moving) this.time += this.step;
    this.width = document.documentElement.clientWidth;
    this.height = innerHeight;
  }

  setView(view: View) {
    this.view = view;
    this.turn = turner(view);
  }

  get seconds() {
    return this.moving ? this.step : 0;
  }

  /** How much of the way to go this frame. A higher speed gets there sooner. When paused, it jumps. */
  ease(speed: number) {
    return this.moving ? 1 - Math.exp(-this.step * speed) : 1;
  }
}

/** Dots grow a little with the planet, but never too small or too big. */
export const dotScale = ({ view }: Scene) => Math.max(0.72, Math.min(1.7, view.radius / 340));

/** Asks for a new picture. Needed while motion is paused, when nothing is drawn by itself. */
export const wake = () => document.dispatchEvent(new Event('planet:wake'));
