// The toy blocks: one per project, in the order they sit in the pile. No React, no three.js here.
import { projects } from "./profile";

export type Block = {
  id: string;
  /** The letter on the block's face. */
  letter: string;
  /** The painted face. */
  color: string;
  /** The shaded underside. */
  shade: string;
  /** The letter's colour on the face. */
  ink: string;
};

const paint: Omit<Block, "id">[] = [
  { letter: "S", color: "#E63946", shade: "#B92B37", ink: "#FFFFFF" },
  { letter: "Q", color: "#F4B942", shade: "#CF982E", ink: "#2B2118" },
  { letter: "A", color: "#457B9D", shade: "#36627E", ink: "#FFFFFF" },
  { letter: "U", color: "#2A9D8F", shade: "#1F7D73", ink: "#FFFFFF" },
  { letter: "F", color: "#F28C38", shade: "#C96F26", ink: "#2B2118" },
  { letter: "C", color: "#7CB342", shade: "#5F8E2F", ink: "#2B2118" },
];

export const blocks: Block[] = projects.map((project, i) => ({ id: project.id, ...paint[i % paint.length] }));

export function blockFor(id: string): Block {
  return blocks.find((b) => b.id === id) ?? blocks[0];
}

/** The project after this one, wrapping round, so the last block leads back to the first. */
export function nextProjectId(id: string): string {
  const i = projects.findIndex((p) => p.id === id);
  return projects[(i + 1) % projects.length].id;
}

export const BLOCK_SIZE = 1;
const GAP = 0.06;

export type Slot = { x: number; y: number; z: number; yaw: number };

/** Where each block of a pyramid sits: the widest row on the desk, each row above one block shorter and centred. */
export function pileSlots(count: number): Slot[] {
  let base = 1;
  while ((base * (base + 1)) / 2 < count) base += 1;
  const step = BLOCK_SIZE + GAP;
  const slots: Slot[] = [];
  for (let row = 0, width = base; slots.length < count && width > 0; row += 1, width -= 1) {
    for (let i = 0; i < width && slots.length < count; i += 1) {
      const n = slots.length;
      slots.push({
        x: (i - (width - 1) / 2) * step,
        y: BLOCK_SIZE / 2 + row * BLOCK_SIZE,
        z: ((n * 37) % 7) * 0.012 - 0.036,
        // A hand set these down: each a few degrees off square.
        yaw: (((n * 53) % 9) - 4) * 0.022,
      });
    }
  }
  return slots;
}
