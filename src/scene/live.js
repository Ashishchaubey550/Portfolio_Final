// What the page and the 3D tell each other. The scene reads and writes these every frame.
export const live = {
  name: '', // the visitor's business, printed on the ribbon
  spot: { x: 70, y: 50 }, // where the ribbon is on screen, in percent
  press: () => {}, // sends a bump along the ribbon
  cheer: () => {}, // a full turn and a few bumps
};
