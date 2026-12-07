// hey guys, so if you decide to look at my source code and see all the yap
// it's one of two reasons:
// number 1: i livestream with my friends while we talk so ometimes i cnat turn on my mic since its late
// so i use comments :D
// number 2: PHANTOPM and CITADEL YAYY
import * as THREE from "three";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";
// lovely post processing yum yum :D
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";

// for the shaking of the cube
import { SimplexNoise } from "three/addons/math/SimplexNoise.js";

import { patternRecog } from "./js/cube/patternRecog";
import { patterns } from "./js/cube/patterns";
import { cubeHelp } from "./js/cube/cube";
import { properties } from "./js/helper/properties";
import { layerRotHelp } from "./js/cube/layerRot";
import { shakeHelp } from "./js/animations/shake";

const pieces = [];
const cube = new THREE.Group();
const { moveToRot, updateGroupPos, getLayer } = layerRotHelp({ cube, pieces });

const scrambelVec = [];
const currSeed = "";

let scrambling = false;
let shakeIntensity = 0;
const shakeNoise = new SimplexNoise();
const { shake, larp } = shakeHelp({ cube, noise: shakeNoise });

// cube stuff
const loader = new OBJLoader();
let roughness = 0.01

// events
let finishedCards = false;
let faceShot = false;
