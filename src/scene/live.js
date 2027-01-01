// What the page and the 3D tell each other. The scene reads and writes these every frame.
export const live = {
  name: '', // the visitor's business, written on the 3D page
  spot: { x: 70, y: 50 }, // where the object is on screen, in percent
  press: () => {}, // sends one order through the layers
  cheer: () => {}, // a full turn and a burst of orders
};
