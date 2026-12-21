// What the page tells the 3D scene every frame, kept outside React so scrolling never re-renders.
export const journey = {
  /** Station coordinate the page has scrolled to. */
  target: 0,
  /** The same, eased: where the rover and camera are. */
  smooth: 0,
  /** 0 when the visitor prefers reduced motion, else 1: scales every idle movement. */
  motion: 1,
};
