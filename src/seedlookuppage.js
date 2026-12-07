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
import { setupLight } from "./js/scene/lighting";
import { setupPostProcessing } from "./js/scene/postprocessing";
import { ThreeMFLoader } from "three/examples/jsm/Addons.js";
import { textInteraction } from "./js/animations/textInteraction";
import {
  rotateCamera,
  setCameraRot,
  maekCamDrag,
} from "./js/camera/cameradrag.js";

import { state } from "./js/helper/state";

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
let roughness = 0.01;

// events
let finishedCards = false;
let faceShot = false;

// scene groups
const scene = new THREE.Scene();
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false }); // ew antalias

// camera
const camPiv = new THREE.Group();
const camPivX = new THREE.Group();
const raycast = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const camera = new THREE.OrthographicCamera(
  -properties.size,
  properties.size,
  properties.size,
  -properties.size,
  0.1,
  35,
);
camera.lookAt(0, 0, 0);

const cubeTools = cubeHelp({
  pieces,
  cube,
  loader,
  spacing: properties.spacing,
  pieceScale: properties.pieceScale,
  faceMaterials: properties.faceMaterials,
  faceColors: properties.faceColors,
  innerMaterial: properties.innerMaterial,
});

camera.position.set(0, 0, 7);
camera.lookAt(0, 0, 0);
scene.add(camPiv);
camPiv.add(camPivX);
camPivX.add(camera);

camPiv.rotation.y = THREE.MathUtils.degToRad(45);
camPivX.rotation.x = THREE.MathUtils.degToRad(-25);

renderer.setSize(properties.pxCount, properties.pxCount, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.75;

renderer.setClearColor(0x000000, 0);
const container = document.getElementById("canvasContainer");
container.appendChild(renderer.domElement);

const composer = new EffectComposer(renderer);

const renderPass = new RenderPass(scene, camera);
renderPass.clearAlpha = 0;
composer.addPass(renderPass);

setupPostProcessing(scene, composer, camera, properties.pxCount);
setupLight(scene);

scene.add(cube);
cubeTools.initCube();

function animate() {
  requestAnimationFrame(animate);
  composer.render();
  rotateCamera(camPiv, camPivX, state.faceSelected);
}

animate();

const cubeRender = document.querySelector("canvas");
maekCamDrag(cubeRender);
textInteraction();
