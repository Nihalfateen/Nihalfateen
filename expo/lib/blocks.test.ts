import { expect, test } from "bun:test";

import { BLOCK_SIZE, blocks, nextProjectId, pileSlots } from "./blocks";
import { projects } from "./profile";

test("every project has its own block", () => {
  expect(blocks.map((b) => b.id)).toEqual(projects.map((p) => p.id));
  expect(new Set(blocks.map((b) => b.color)).size).toBe(projects.length);
});

test("six blocks make a 3-2-1 pyramid with no two blocks overlapping", () => {
  const slots = pileSlots(6);
  expect(slots.map((s) => s.y)).toEqual([0.5, 0.5, 0.5, 1.5, 1.5, 2.5]);
  for (let a = 0; a < slots.length; a += 1) {
    for (let b = a + 1; b < slots.length; b += 1) {
      const apart = Math.abs(slots[a].x - slots[b].x) >= BLOCK_SIZE || Math.abs(slots[a].y - slots[b].y) >= BLOCK_SIZE;
      expect(apart).toBe(true);
    }
  }
});

test("the last project leads back to the first", () => {
  expect(nextProjectId(projects[projects.length - 1].id)).toBe(projects[0].id);
  expect(nextProjectId(projects[0].id)).toBe(projects[1].id);
});
