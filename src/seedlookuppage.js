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
import { properties, Card } from "./js/helper/properties";
import { layerRotHelp } from "./js/cube/layerRot";
import { shakeHelp } from "./js/animations/shake";
import { setupLight } from "./js/scene/lighting";
import { setupPostProcessing } from "./js/scene/postprocessing";
import { ThreeMFLoader } from "three/examples/jsm/Addons.js";
import { textInteraction } from "./js/animations/textInteraction";

import {
  setupSounds,
  scrambleLoading,
  loadCard,
  turn,
  shutterRot,
} from "./js/audio/audioHandler.js";
import { initLoading } from "./js/animations/loading.js";

import { larp, delay } from "./js/helper/functions.js";

import {
  rotateCamera,
  setCameraRot,
  maekCamDrag,
} from "./js/camera/cameradrag.js";

import { state } from "./js/helper/state";
import { exportCubeFormat } from "three/examples/jsm/inspector/extensions/color-grading/LUTMath.js";
import { faces, genScramb } from "./js/cube/scrambleGen.js";
import { maekCard } from "./js/ui/cards.js";

const pieces = [];
const cube = new THREE.Group();
const { moveToRot, updateGroupPos, getLayer } = layerRotHelp({ cube, pieces });

const scrambleVec = [];
let lastScramVec = [];
let currSeed = "";

let scrambled = false;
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
  Card,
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
initLoading(false);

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

  if (scrambled) {
    seedInput.addEventListener("input", () => {
      scrambleBtn.classList.remove("down");
      scrambleBtn.classList.add("down-visible");
    });
  }
}

animate();

function findScramble(rst) {
  currSeed = parseInt(seedInput.value, 10);
  let completedCount = 0;
  lastScramVec = [...scrambleVec];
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
  scrambleLoading(true);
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
        scrambleLoading(false);
        playScramble(rst);
      }
      span.classList.add("locked");
    }, spinDuration);
  });
}

async function playScramble(rst) {
  scrambled = false;
  if (!rst) {
    for (const move of scrambleVec) {
      scrambling = true;
      turn();
      await moveToRot(move, 200);
      await delay(50);
    }
    scrambling = false;
    scrambled = true;
    await handleCards();
  } else {
    if (lastScramVec) {
      for (const move of [...lastScramVec].reverse()) {
        scrambling = true;
        turn();
        await moveToRot(properties.oppositeMoves[move], 40);
      }
      await delay(200);
      for (const move of scrambleVec) {
        scrambling = true;
        turn();
        await moveToRot(move, 200);
        await delay(50);
      }
      scrambling = false;
      scrambled = true;
      await handleCards();
    }
  }
}

scrambleBtn.addEventListener("click", (event) => {
  if (seedInput.value) {
    if (!scrambleBtn.classList.contains("down-visible")) {
      if (scrambleVec.length === 0) findScramble(false);
    } else {
      scrambleBtn.classList.remove("down-visible");
      findScramble(true);
    }
  }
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

    for (let j = 0; j < patterns.length; j++) {
      if (matchPattern(patterns[j], faceGrid, face)) {
        totalCards.push(
          new Card(patterns[j].name, face, patterns[j].exp, patterns[j].tier),
        );
      }
    }
    oppositesMatch(faceGrid, face);
  }
  totalCards.sort((a, b) => {
    const rankA = properties.rarityIndex[a.rarity.toLowerCase()] || 99;
    const rankB = properties.rarityIndex[b.rarity.toLowerCase()] || 99;
    return rankA - rankB;
  });

  let expAnimationActive = false;
  async function animateEXP() {
    if (expAnimationActive) return;
    expAnimationActive = true;
    while (totalEXP - currEXP > 0.1) {
      currEXP = larp(currEXP, totalEXP, 0.25); // this will never get old
      expCount.textContent = "EXP: " + Math.floor(currEXP);
      await delay(30);
    }
    currEXP = totalEXP;
    expCount.textContent = "EXP: " + totalEXP;
    expAnimationActive = false;
  }

  for (const cardItem of totalCards) {
    const cardKey = `${cardItem.name}`;
    const count = (totalCardsMap.get(cardKey) || 0) + 1;
    totalCardsMap.set(cardKey, count);
    let cardCurrEXP = cardItem.exp;

    if (cardElementsMap.has(cardKey)) {
      const existingCardCount = cardElementsMap.get(cardKey);
      existingCardCount.count.textContent = `x${count}`; // the x is for like x3, x4
      existingCardCount.faces.push(cardItem.face);
      existingCardCount.faceElement.textContent =
        "Face: " + existingCardCount.faces.join(", "); // R, U, F blabalbbla
      if (
        cardItem.name.toUpperCase() === "FULL FACE" &&
        existingCardCount.faces.length === 6
      ) {
        cardCurrEXP = cardCurrEXP * 6 * 6 - cardItem.exp * 5;
      }
      totalEXP += cardCurrEXP;
      animateEXP();

      await delay(850);
      continue;
    }
    totalEXP += cardCurrEXP;
    animateEXP();
    finishedCards = true;
    const newCard = maekCard(cardContainer, cardItem, cardCurrEXP);

    cardElementsMap.set(cardKey, {
      count: newCard[0],
      faces: [cardItem.face],
      faceElement: newCard[1],
    });
    loadCard(newCard[2]);
    await delay(Math.min(Math.max(cardItem.exp, 400), 4000));
  }
  finishedCards = true;
}

const cubeRender = document.querySelector("canvas");
maekCamDrag(cubeRender);

window.addEventListener("setupShit", () => {
  textInteraction();
  setupSounds();
});

document.addEventListener("click", function handleCardRotation(event) {
  const clickedCard = event.target.closest(".card");
  if (!clickedCard) return;

  const face = clickedCard.dataset.face;
  if (properties.faceAngle[face] === undefined) return;

  state.currVelY = 0;
  state.currVelX = 0;

  if (
    state.targetRotX != properties.faceAngle[face].x ||
    state.targetRotY != properties.faceAngle[face].y
  ) {
    shutterRot();

    state.targetRotY = properties.faceAngle[face].y;
    state.targetRotX = properties.faceAngle[face].x;
  }
});
