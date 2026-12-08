// hey guys, so if you decide to look at my source code and see all the yap
// it's one of two reasons:
// number 1: i livestream with my friends while we talk so ometimes i cnat turn on my mic since its late
// so i use comments :D
// number 2: PHANTOPM and CITADEL YAYY
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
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

import { larp, delay } from "./js/helper/functions.js";

import {
  rotateCamera,
  setCameraRot,
  maekCamDrag,
} from "./js/camera/cameradrag.js";

import { state } from "./js/helper/state";
import { exportCubeFormat } from "three/examples/jsm/inspector/extensions/color-grading/LUTMath.js";
import { faces, genScramb } from "./js/cube/scrambleGen.js";

const pieces = [];
const cube = new THREE.Group();
const { moveToRot, updateGroupPos, getLayer } = layerRotHelp({ cube, pieces });

const scrambleVec = [];
let currSeed = "";

let scrambling = false;
let shakeIntensity = 0;
const shakeNoise = new SimplexNoise();
const { shake } = shakeHelp({ cube, noise: shakeNoise });

// cube stuff
const loader = new GLTFLoader();
let roughness = 0.01;

// events
let finishedCards = false;
let faceShot = false;

// the cards
const totalCards = [];
const totalCardsMap = new Map();

const patternTools = patternRecog({
  pieces,
  opposites: properties.opposites,
  totalCards,
  Card: properties.Card,
  adjacentFaces: properties.adjacentFaces,
});

const { getCurrFace, getFaceDir, getFaceGrid, matchPattern, oppositesMatch } =
  patternTools;

let totalEXP = 0;
let currEXP = 0;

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
const cardContainer = document.getElementById("cardContainer");
const scrambleBtn = document.querySelector(".genbtn");
const seedInput = document.querySelector(".numberInput");
const scramText = document.getElementById("scramble");
const expCount = document.querySelector(".expCount");
const buttonContainer = document.querySelector(".btnContainer");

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

  if (scrambling) {
    shakeIntensity = 0.042;
  } else {
    shakeIntensity = larp(shakeIntensity, 0, 0.1);
  }
  shake(shakeIntensity, 3);
}

animate();

function findScramble() {
  currSeed = parseInt(seedInput.value, 10);
  let completedCount = 0;
  scrambleVec.length = 0;

  scrambleVec.push(...genScramb(currSeed));
  console.log(scrambleVec);

  scramText.classList.remove("hidden");
  scramText.textContent = scrambleVec.join(" ");
  scrambleBtn.classList.add("down");
  seedInput.classList.add("down");

  const rawText = scrambleVec.join(" ");
  const rawScramble = scrambleVec.join("");
  scramText.innerHTML = "";
  rawText.split("").forEach((finalChar, index) => {
    const span = document.createElement("span");
    span.className = "slot-char";
    if (finalChar == " ") {
      span.innerHTML = "&nbsp;";
      scramText.appendChild(span);
      return;
    }
    scramText.append(span);
    const spinDuration = 400 + index * 80;
    const speed = 50;

    span.classList.add("spinning");

    const interval = setInterval(() => {
      span.textContent = faces[Math.floor(Math.random() * faces.length)];
    }, speed);
    setTimeout(() => {
      clearInterval(interval);
      span.textContent = finalChar;
      span.classList.remove("spinning");
      completedCount++;
      if (completedCount === rawScramble.length) {
        playScramble();
      }
      span.classList.add("locked");
    }, spinDuration);
  });
}

async function playScramble() {
  for (const move of scrambleVec) {
    scrambling = true;
    await moveToRot(move);
    await delay(50);
  }
  scrambling = false;
  await handleCards();
}

scrambleBtn.addEventListener("click", (event) => {
  if (scrambleVec.length === 0) findScramble();
});

async function handleCards() {
  expCount.classList.remove("hidden");

  totalCards.length = 0;
  totalCardsMap.clear();

  totalEXP = 0;
  currEXP = 0;
  cardContainer.innerHTML = "";

  const cardElementsMap = new Map();
  for (let i = 0; i < 6; i++) {
    const face = properties.faceIndex[i];
    const faceGrid = getFaceGrid(face);

    for (let j = 0; j < patterns.length(); j++) {
      if (matchPattern(pattern[j], faceGrid, face)) {
        totalCards.push(
          new Card(patterns[j].name, face, patterns[j].exp, patterns[j].tier),
        );
      }
    }
    oppositesMatch(faceGrid, face);
  }
  totalCards.sort((a, b) => {
    const rankA = properties.rarityIndex[a.rarityIndex.toLowerCase()] || 99;
    const rankB = properties.rarityIndex[b.rarityIndex.toLowerCase()] || 99;
    return rankA - rankB;
  });

  let expAnimationActive = false;
  async function animateEXP() {
    if (expAnimationActive) return;
  }
}

const cubeRender = document.querySelector("canvas");
maekCamDrag(cubeRender);

textInteraction();
