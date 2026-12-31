import * as THREE from "three";

let roughness = 0; // face material roughness, i like it shiny because of uv coat

export class Card {
  constructor(name, face, exp, rarity, type, grid) {
    this.name = name;
    this.face = face;
    this.exp = exp;
    this.rarity = rarity;
    this.type = type;
    this.grid = grid;
  }
}

export const properties = {
  spacing: 0.33,
  size: 1.75,
  pieceScale: 0.17,

  pxCount: 256,
  // for highlighting N shit
  animatedMaterials: [],
  // mmm primary internals
  innerMaterial: new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 1,
  }),
  faceMaterials: {
    U: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: roughness,
      name: "W",
    }),
    D: new THREE.MeshPhysicalMaterial({
      color: 0xffff00,
      roughness: roughness,
      name: "Y",
    }),
    R: new THREE.MeshPhysicalMaterial({
      color: 0xed1c3d,
      roughness: roughness,
      name: "R",
    }),
    L: new THREE.MeshPhysicalMaterial({
      color: 0xff8000,
      roughness: roughness,
      name: "O",
    }),
    F: new THREE.MeshPhysicalMaterial({
      color: 0x15d10a,
      roughness: roughness,
      name: "G",
    }),
    B: new THREE.MeshPhysicalMaterial({
      color: 0x0000ff,
      roughness: roughness,
      name: "B",
    }),
  },

  rarityIndex: {
    common: 1,
    uncommon: 2,
    rare: 3,
    anomaly: 4,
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

  // buh buh buh pluh blmbaba
  oppositeMoves: {
    R: "R'",
    "R'": "R",
    R2: "R2",

    L: "L'",
    "L'": "L",
    L2: "L2",

    U: "U'",
    "U'": "U",
    U2: "U2",

    D: "D'",
    "D'": "D",
    D2: "D2",

    F: "F'",
    "F'": "F",
    F2: "F2",

    B: "B'",
    "B'": "B",
    B2: "B2",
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
