// What the page and the 3D tell each other. The scene reads and writes these every frame.
export const live = {
  name: '', // the visitor's business, shown on the last screen
  spot: { x: 70, y: 50 }, // where the screens are in the window, in percent
  cheer: () => {}, // a full turn when a message is sent
};
