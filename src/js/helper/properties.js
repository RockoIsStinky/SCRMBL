export class Card {
  constructor(name, face, exp, rarity) {
    this.name = name;
    this.face = face;
    this.exp = exp;
    this.rarity = rarity;
  }
}

export const properties = {
  spacing: 0.33,
  size: 1.75,
  pieceScale: 0.17,

  rarityIndex: {
    common: 1,
    uncommon: 2,
    rare: 3,
    anomally: 4,
    epic: 5,
    mythic: 6,
  },

  faceColors: {
    U: "W",
    D: "Y",
    F: "G",
    B: "B",
    R: "R",
    L: "O",
  },

  faceIndex: {
    0: "F",
    1: "B",
    2: "U",
    3: "D",
    4: "R",
    5: "L",
  },

  opposites: {
    R: "O",
    O: "R",
    B: "G",
    G: "B",
    W: "Y",
    Y: "W",
  },

  // for the 3d shape recog pluh
  adjacentFaces: new Map([
    ["F", { left: "L", right: "R", top: "U", bottom: "D" }],
    ["R", { left: "F", right: "B", top: "U", bottom: "D" }],
    ["L", { left: "B", right: "F", top: "U", bottom: "D" }],
    ["B", { left: "R", right: "L", top: "U", bottom: "D" }],
    ["U", { left: "L", right: "R", top: "B", bottom: "F" }],
    ["D", { left: "L", right: "R", top: "F", bottom: "B" }],
  ]),
  // so the camera can rotate the the faces
  faceAngle: {
    F: { y: 0, x: 0 },
    B: { y: Math.PI, x: 0 },
    U: { y: 0, x: -Math.PI / 2 },
    D: { y: 0, x: Math.PI / 2 },
    R: { y: Math.PI / 2, x: 0 },
    L: { y: -Math.PI / 2, x: 0 },
  },

  // this is the face to color map
  faceAxis: {
    R: "x",
    L: "x",
    U: "y",
    D: "y",
    F: "z",
    B: "z",
  },

  // for the final face spin
  layerMultiplier: {
    F: -1,
    B: 1,
    R: -1,
    L: 1,
    U: -1,
    D: 1,
  },
};
