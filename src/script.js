// hey guys, so if you decide to look at my source code and see all the yap
// it's one of two reasons:
// number 1: i livestream with my friends while we talk so ometimes i cnat turn on my mic since its late
// so i use comments :D
// number 2: PHANTOPM
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
// lovely post processing yum yum :D
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";

// for the shaking of the cube
import { SimplexNoise } from "three/addons/math/SimplexNoise.js";

// share icon bruh
import shareIcon from "../assets/share.svg";

//auth
import { initAuth } from "./js/auth.js";

// theese are all the helper fucntions
import { patterns } from "./js/cube/patterns.js";
import { cubeHelp } from "./js/cube/cube.js";
import { highlightHelp } from "./js/cube/highlight.js";
import { layerRotHelp } from "./js/cube/layerRot.js";
import { patternRecog } from "./js/cube/patternRecog.js";
import { faces, genScramb } from "./js/cube/scrambleGen.js";
import { shakeHelp } from "./js/animations/shake.js";
import { textInteraction } from "./js/animations/textInteraction.js";
import { loadLeaderboard } from "./js/leaderboard/leaderboards.js";
import { addUsername } from "./js/leaderboard/username.js";
import { setupLight } from "./js/scene/lighting.js";
import { setupPostProcessing } from "./js/scene/postprocessing.js";
import { maekCard } from "./js/ui/cards.js";
import { initLoading } from "./js/animations/loading.js";

import { loadWager } from "./js/ui/wagers.js";

import "./js/ui/popups.js";

import { larp, delay } from "./js/helper/functions.js";
import {
  setupSounds,
  scrambleLoaded,
  loadCard,
  scrambleLoading,
  turn,
  shutterRot,
  addShareAudio,
} from "./js/audio/audioHandler.js";

import {
  rotateCamera,
  setCameraRot,
  maekCamDrag,
} from "./js/camera/cameradrag.js";
import {
  initSpinnyBoi,
  createFaceRot,
  destroyFaceRot,
  spinnyBoi,
  bongCore,
} from "./js/cube/spinnyBoi.js";

import { state } from "./js/helper/state.js";
import { properties, Card } from "./js/helper/properties.js";

// this is the pieces array to sotre lal the pieces in the cube
const pieces = [];
const cube = new THREE.Group();
const { moveToRot, updateGroupPos, getLayer } = layerRotHelp({ cube, pieces });

let scrambleVec = []; // the scramble and the seed
let finalSeed = "";

let scrambling = false;
let shakeIntensity = 0;
const shakeNoise = new SimplexNoise();
const { shake } = shakeHelp({ cube, noise: shakeNoise });

const loader = new GLTFLoader();

// events
let finishedCards = false;
let faceShot = false;

const clock = new THREE.Timer();

let currentHighlightedFace = null;
let buttonShareSpawn = false;

for (const material of Object.values(properties.faceMaterials)) {
  material.oldCol = material.color.clone();
  material.targetCol = material.color.clone();
}

// camera related nodes
const camPiv = new THREE.Group();
const camPivX = new THREE.Group();
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const camera = new THREE.OrthographicCamera(
  -properties.size,
  properties.size,
  properties.size,
  -properties.size,
  0.1,
  8,
);
camera.lookAt(0, 0, 0);

let highlightFacesSize = 0.506;
// for sorting, the rarest will be at the bottom of the card container
// hopefully there will be more patterns later on with more tiers!
// MUAHAHAHAH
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

let totalCards = [];
let wagerCards = [];
let selectedWagers = [];
const totalCardsMap = new Map();
const wagerCardsMap = new Map();
const patternTools = patternRecog({
  pieces,
  opposites: properties.opposites,
  totalCards,
  Card,
  adjacentFaces: properties.adjacentFaces,
});
const {
  getCurrFace,
  getFaceDir,
  getFaceGrid,
  compareGrids,
  matchPattern,
  oppositesMatch,
} = patternTools;
const highlightTools = highlightHelp({
  cube,
  pieces,
  highlightFacesSize,
  getFaceDir,
  getCurrFace,
});
const { hitboxGroup, highlight } = highlightTools;

const scene = new THREE.Scene();
const renderer = new THREE.WebGLRenderer({
  alpha: true,
  antialias: false,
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
console.log("pices go br: ", pieces.length);
highlightTools.initHitboxes();
initWager();

console.log(properties.animatedMaterials.length);
console.log(properties.animatedMaterials);

const referrer = !document.referrer.includes("leaderboards.html");

initLoading(referrer);

// the loop
function animate() {
  requestAnimationFrame(animate);
  if (scrambling) {
    shakeIntensity = 0.042;
  } else {
    shakeIntensity = larp(shakeIntensity, 0, 0.1); // haha larp larp larp sahur
  }
  shake(shakeIntensity, 3);
  rotateCamera(camPiv, camPivX, state.faceSelected);
  camPiv.rotation.y += state.rotY;
  camPivX.rotation.x += state.rotX;

  if (state.faceSelected) {
    faceShot = true;
    camera.zoom = larp(camera.zoom, 1.4, 0.08); // the zoom into the face
    camera.updateProjectionMatrix();
    facePopup.textContent = "drag the corners or edges to spin the face";
  } else {
    if (faceShot) {
      if (state.finished) {
        facePopup.textContent = "you scrambled a cube, go touch grass";
      } else {
        facePopup.textContent = "double-click to select a face";
      }
      setCameraRot(-25, 45);
      faceShot = false;
    }
    camera.zoom = larp(camera.zoom, 1, 0.08);
    camera.updateProjectionMatrix();
  }

  for (const material of properties.animatedMaterials) {
    material.color.lerp(material.targetCol, 0.15);
  }
  clock.update();
  const frameDt = Math.min(clock.getDelta(), 0.05);

  bongCore(frameDt); // phill reference

  composer.render();
}

animate();

function initWager() {
  for (let i = 0; i < patterns.length; i++) {
    wagerCards.push(
      new Card(
        patterns[i].name,
        "??",
        patterns[i].exp,
        patterns[i].tier,
        patterns[i].type,
        patterns[i].grid,
      ),
    );
  }
}

const toggleItem = (arr, item) =>
  arr.includes(item) ? arr.filter((i) => i !== item) : [...arr, item];

function loadWagerCards() {
  const cardElementsMap = new Map();

  const wagerCardContainer = document.getElementById("wagerCardContainer");
  wagerCardContainer.innerHTML = "";
  // sort it so it wont be jumbeled up
  wagerCards.sort((a, b) => {
    const rankA = properties.rarityIndex[a.rarity.toLowerCase()] || 99;
    const rankB = properties.rarityIndex[b.rarity.toLowerCase()] || 99;
    return rankA - rankB;
  });

  for (const cardItem of wagerCards) {
    const cardKey = `${cardItem.name}`;
    const count = (wagerCardsMap.get(cardKey) || 0) + 1;
    wagerCardsMap.set(cardKey, count);

    if (cardElementsMap.has(cardKey)) continue; // removes duplicates

    let cardCurrEXP = cardItem.exp;

    // wager card, no extras needed (false)
    const newCard = maekCard(wagerCardContainer, cardItem, cardCurrEXP, false);

    cardElementsMap.set(cardKey, {
      count: newCard[0],
      faces: [cardItem.face],
      faceElement: newCard[1],
    });
    if (selectedWagers.includes(cardKey.toLowerCase())) {
      newCard[2].classList.add("pop");
    }
    newCard[2].addEventListener("click", () => {
      // toggleespam
      newCard[2].classList.toggle("pop");
      selectedWagers = toggleItem(selectedWagers, cardKey.toLowerCase());
    });
  }
}

const wagerPopup = document.getElementById("wagerPopup");
const wagerSearch = document.getElementById("wagerSearch");
const wagerBtn = document.getElementById("wagerBtn");
let prevSearched = null;

function updateWagerSearch() {
  const query = wagerSearch.value.trim().toLowerCase();
  const searchedPatterns = patterns.filter((p) =>
    p.name.toLowerCase().includes(query),
  );
  // so we can stop constant reloading since its anoying on the animations
  const currSearched = searchedPatterns.map((p) => p.name).join("|");
  if (currSearched === prevSearched) return;
  prevSearched = currSearched;
  wagerCards = searchedPatterns.map(
    (p) => new Card(p.name, "??", p.exp, p.tier, p.type, p.grid),
  );
  loadWagerCards();
}

function wager() {
  // i love async
  loadWagerCards();
  wagerPopup.showModal();
  wagerSearch.addEventListener("input", () => {
    updateWagerSearch();
  });
  wagerBtn.addEventListener("click", () => {
    wagerSelected();
    if (scrambleVec.length === 0) handleGeneration();
  });
}

let addedSucessfulWagerContainer = false;
let addedFailedWagerContainer = false;

async function checkWager() {
  const sucessfulWagerMap = new Map();
  for (const wager of selectedWagers) {
    const targetName = String(wager).trim().toLowerCase();
    const matchedPattern = totalCards.find(
      (i) => i.name.trim().toLowerCase() === targetName,
    );
    if (!matchedPattern) {
      console.log("no patterns found for: ", wager);
      const wagerEXP = patterns.find(
        (i) => i.name.trim().toLowerCase() === targetName,
      ).exp;
      const expLoss = Math.trunc(wagerEXP * 0.45);
      console.log("expLoss: ", expLoss);
      totalEXP = Math.max(0, Number(totalEXP) - expLoss); // prevent < 0
      animateEXP();
      if (!addedFailedWagerContainer) {
        cardContainer.insertAdjacentHTML("beforeend", failedWagerHTML);
        addedFailedWagerContainer = true;
      }
      loadWager("#failedWagerContainer", wager, 1, expLoss, "-");
      await delay(Math.min(Math.max(expLoss, 100), 1000));
    } else {
      const wagerEXP = Number(matchedPattern.exp) || 0;
      const wagerMultiplier = Math.pow(wagerEXP / 100, 0.4);
      const expPayout = wagerEXP * wagerMultiplier;
      totalEXP = Math.trunc(Number(totalEXP) + expPayout);
      animateEXP();

      const existing = sucessfulWagerMap.get(targetName); // storing for updating the count

      if (!existing) {
        if (!addedSucessfulWagerContainer) {
          cardContainer.insertAdjacentHTML("beforeend", sucessfulWagerHTML);
          addedSucessfulWagerContainer = true;
        }
        const ui = loadWager(
          "#sucessfulWagerContainer",
          wager,
          1,
          expPayout,
          "+",
        );
        sucessfulWagerMap.set(targetName, {
          count: 1,
          totalPayout: expPayout,
          ui: ui,
        });
        await delay(Math.min(Math.max(expPayout, 100), 1400));
      } else {
        existing.count += 1;
        existing.totalPayout += expPayout;
        existing.ui.countItem.textContent = `${existing.count}X`;
        existing.ui.animateEXP(existing.totalPayout);
      }
    }
  }
}

function wagerSelected() {
  buttonContainer.innerHTML = "";
}

// once i click the gen btn it generates the scramble
function handleGeneration() {
  finalSeed = "";
  let completedCount = 0;
  scrambleVec.length = 0;
  if (finalSeed.length === 0) {
    // so we avoid empty scrambles (except for like 0.00000001)
    for (let i = 0; i < 8; i++) {
      finalSeed += String(Math.floor(Math.random() * 10));
    }
  }
  scrambleVec.push(...genScramb(parseInt(finalSeed, 10)));

  scramText.classList.remove("hidden");
  genNum.classList.remove("hidden");
  scramText.textContent = scrambleVec.join(" ");
  genNum.textContent = "SEED: " + finalSeed;
  scramText.dataset.split = "false";
  textInteraction();
  scrambleLoaded();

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
        playScramble();
      }

      span.classList.add("locked");
    }, spinDuration);
  });
}

// html part / camera rotation

let totalEXP = 0;
let currEXP = 0;

const genNum = document.getElementById("genNum");
const scramText = document.getElementById("scramble");
const cardContainer = document.getElementById("cardContainer");
const expCount = document.querySelector(".expCount");
const buttonContainer = document.querySelector(".btnContainer");

const facePopup = document.querySelector(".facepopup");
const cubeRender = document.querySelector("canvas");

maekCamDrag(cubeRender);

const shareHTML = `
  <button type="button" class="share pop">
    <img class="shareicon" src="${shareIcon}" alt="share" />
  </button>
`;

const sucessfulWagerHTML = `
<div id="sucessfulWagerContainer">
  <h3>SUCESSFUL WAGERS</h3>
  <div style="display: flex">
    <div class="wagerItems" style="margin-right: auto"></div>
    <div class="wagerEXPs" style="margin-left: auto"></div>
  </div>
</div>`;

const failedWagerHTML = `
<div id="failedWagerContainer">
  <h3>LOST WAGERS</h3>
  <div style="display: flex">
    <div class="wagerItems" style="margin-right: auto"></div>
    <div class="wagerEXPs" style="margin-left: auto"></div>
  </div>
</div>`;

const startWager = document.getElementById("startWager");
startWager.addEventListener("click", () => {
  console.log("wager time woo");
  wager();
});

async function playScramble() {
  for (const move of scrambleVec) {
    scrambling = true;
    turn();
    await moveToRot(move, 200);
  }
  scrambling = false;
  await handleCards();
}

let expAnimationActive = false;

async function animateEXP() {
  // i might change the curve later
  if (expAnimationActive) return;
  expAnimationActive = true;
  while (totalEXP - currEXP > 0.1) {
    currEXP = larp(currEXP, totalEXP, 0.25); // larp larp larp sahur
    expCount.textContent = "EXP: " + Math.floor(currEXP);
    await delay(30);
  }
  currEXP = totalEXP;
  expCount.textContent = "EXP: " + totalEXP;
  expAnimationActive = false;
}

async function handleCards() {
  // reset everything
  expCount.classList.remove("hidden");
  totalCards.length = 0;
  totalCardsMap.clear();
  totalEXP = 0;
  currEXP = 0;
  cardContainer.innerHTML = "";

  const cardElementsMap = new Map();
  const cubeFaces = [];

  // maximum check passes is 24 per pattern
  for (let i = 0; i < 6; i++) {
    const face = properties.faceIndex[i];
    const faceGrid = getFaceGrid(face);
    console.log(faceGrid);
    cubeFaces.push(faceGrid);

    oppositesMatch(faceGrid, face);
  }
  for (let currPattern = 0; currPattern < patterns.length; currPattern++) {
    if (patterns[currPattern].type !== "entire") {
      for (let faceIdx = 0; faceIdx < 6; faceIdx++) {
        const face = properties.faceIndex[faceIdx];
        const faceGrid = cubeFaces[faceIdx];

        if (matchPattern(patterns[currPattern], faceGrid, face)) {
          console.log(patterns[currPattern].name + ": true on " + face);
          totalCards.push(
            new Card(
              patterns[currPattern].name,
              face,
              patterns[currPattern].exp,
              patterns[currPattern].tier,
              patterns[currPattern].type,
              patterns[currPattern].grid,
            ),
          );
        }
      }
    } else {
      if (compareGrids(patterns[currPattern].grid, cubeFaces)) {
        if (patterns[currPattern].name === "Solved Cube")
          totalCards = totalCards.filter((card) => card.name !== "Full Face");
        console.log(patterns[currPattern].name + ": true on cube");
        totalCards.push(
          new Card(
            patterns[currPattern].name,
            "all",
            patterns[currPattern].exp,
            patterns[currPattern].tier,
            patterns[currPattern].type,
            patterns[currPattern].grid,
          ),
        );
      }
    }
  }

  // sort it so it wont be jumbeled up
  totalCards.sort((a, b) => {
    const rankA = properties.rarityIndex[a.rarity.toLowerCase()] || 99;
    const rankB = properties.rarityIndex[b.rarity.toLowerCase()] || 99;
    return rankA - rankB;
  });

  for (const cardItem of totalCards) {
    console.log(cardItem);
    const cardKey = `${cardItem.name}`;
    const count = (totalCardsMap.get(cardKey) || 0) + 1;
    totalCardsMap.set(cardKey, count);

    let cardCurrEXP = cardItem.exp;

    if (cardElementsMap.has(cardKey)) {
      const existingCardCount = cardElementsMap.get(cardKey);
      existingCardCount.count.textContent = `x${count}`;
      existingCardCount.faces.push(cardItem.face);
      existingCardCount.faceElement.textConOtent =
        "Face: " + existingCardCount.faces.join(", ");
      totalEXP += cardCurrEXP;
      animateEXP();

      await delay(850);
      continue;
    }

    totalEXP += cardCurrEXP;
    animateEXP();

    // much better now! messy returns but whatever
    const newCard = maekCard(cardContainer, cardItem, cardCurrEXP, true);

    cardElementsMap.set(cardKey, {
      count: newCard[0],
      faces: [cardItem.face],
      faceElement: newCard[1],
    });
    loadCard(newCard[2]);
    await delay(Math.min(Math.max(cardItem.exp, 400), 4000));
  }
  facePopup.classList.remove("hidden");
  finishedCards = true;
}

function addShare() {
  // this just adds the sharing button :D
  if (buttonContainer && !buttonShareSpawn) {
    buttonContainer.insertAdjacentHTML("beforeend", shareHTML);
    addShareAudio();
    buttonShareSpawn = true;
  } else {
    console.warn("cannot find btncontainer");
  }
}

// i thought theese fonts are sick so
document.addEventListener("click", async (event) => {
  const shareBtn = event.target.closest(".share");
  if (!shareBtn) return;
  try {
    event.stopPropagation();

    // another google pull
    const toMonospace = (text) => {
      return text
        .split("")
        .map((char) => {
          const code = char.charCodeAt(0);
          if (code >= 65 && code <= 90) {
            return String.fromCodePoint(0x1d670 + (code - 65));
          } else if (code >= 97 && code <= 122) {
            return String.fromCodePoint(0x1d68a + (code - 97));
          } else if (code >= 48 && code <= 57) {
            return String.fromCodePoint(0x1d7f6 + (code - 48));
          }
          return char;
        })
        .join("");
    };

    const toBoldSans = (text) => {
      return text
        .split("")
        .map((char) => {
          const code = char.charCodeAt(0);
          if (code >= 65 && code <= 90) {
            return String.fromCodePoint(0x1d5d4 + (code - 65));
          } else if (code >= 97 && code <= 122) {
            return String.fromCodePoint(0x1d5ee + (code - 97));
          }
          return char;
        })
        .join("");
    };

    // fixed sharing
    const title = `🧩 ${toBoldSans("My Daily SCRMBL")}`;
    const scrambleLable = toBoldSans("Scramble: ");
    const seedText = toMonospace(`Seed: ${finalSeed}`);
    const scramble = toMonospace(scrambleVec.toString().replaceAll(",", " "));
    const expText = toBoldSans("EXP: ") + totalEXP;
    const cardText = toBoldSans("Cards: ");
    const topThree = totalCards
      .slice(-3)
      .reverse()
      .map((card) => card.name)
      .join(", ");
    const remaining = totalCards.length - 3;
    const cardsText =
      remaining > 0 ? `${topThree} and ${remaining} more` : topThree;

    const shareText = `${title}\n\n\n${expText}\n\n${scrambleLable}\n${seedText}\n${scramble}\n${cardText}\n${cardsText}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(shareText);
        console.log("coppied :D");
      } catch (cliperr) {
        console.error("clipboard failed: ", cliperr);
      }
    }
    if (navigator.share) {
      try {
        await navigator.share({
          title: "My Daily SCRMBL",
          text: shareText,
        });
      } catch (err) {
        console.log("kaboom: ", err);
      }
    }
  } catch (err) {
    console.error("buzz buzz, copy error: ", err);
  }
});

function getCoordinates(e) {
  if (e.touches && e.touches.length > 0) {
    return { x: e.touches[0].clientX, y: e.touches[0].clientY };
  } else if (e.changedTouches && e.changedTouches.length > 0) {
    return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
  }
  return { x: e.clientX, y: e.clientY };
}

function updateMouseVector(clientX, clientY) {
  const rect = renderer.domElement.getBoundingClientRect();
  mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
}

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
let hit;

function pointerRst() {
  state.isMouseDown = false;
  state.isDragging = false;
  state.rotX = 0;
  state.rotY = 0;
  state.spinVel = 0;
  state.lastX = null;
  state.lastY = null;
  cubeRender.style.cursor = "grab";

  if (currentHighlightedFace !== null) {
    currentHighlightedFace = null;
    highlight(null);
  }
  destroyFaceRot();
}

window.addEventListener("blur", pointerRst);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pointerRst();
});

window.addEventListener("pointermove", (e) => {
  // this highlights the face, explanation is in the highlights helper function
  // but basically you get the intersecting object, get the name and then highlight that face
  const coords = getCoordinates(e);
  updateMouseVector(coords.x, coords.y);

  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(hitboxGroup.children, false);
  if (intersects.length > 0) {
    hit = intersects[0];
    const faceKey = hit.object.name;

    if (currentHighlightedFace !== faceKey) {
      currentHighlightedFace = faceKey;
      highlight(faceKey);
    }
  } else {
    if (currentHighlightedFace !== null) {
      currentHighlightedFace = null;
      highlight(null);
    }
  }
});

window.addEventListener("dblclick", () => {
  // this is the double click selection for the faces once you finish the scramble
  if (
    !finishedCards ||
    state.isDragging ||
    state.faceSelected ||
    state.finished
  )
    return; // some boundaries
  const intersects = raycaster.intersectObjects(hitboxGroup.children, false);

  let faceKey = null;

  // if we are intersecting a face with our raycast, each piece will have a unique userdata (name)
  if (intersects.length > 0) {
    hit = intersects[0];
    faceKey = hit.object.name;
  }

  // rotate the camera to that face :D
  if (faceKey && properties.faceAngle[faceKey]) {
    state.currVelY = 0;
    state.currVelX = 0;

    state.targetRotY = properties.faceAngle[faceKey].y;
    state.targetRotX = properties.faceAngle[faceKey].x;
    state.faceSelected = true;
  }
});

initSpinnyBoi({
  getLayer,
  updateGroupPos,
  faceAxis: properties.faceAxis,
  layerMultiplier: properties.layerMultiplier,
  larp,
  onComplete: async () => {
    facePopup.classList.add("hidden");

    await handleCards();

    await checkWager();

    addUsername(totalEXP, finalSeed);
    addShare();
  },
});

cubeRender.addEventListener("pointerdown", (e) => {
  // rahahahaha
  if (e.cancelable) e.preventDefault();
  cubeRender.style.cursor = "grabbing";

  const { x, y } = getCoordinates(e);
  Object.assign(state, {
    isMouseDown: true,
    lastX: x,
    lastY: y,
    lastMoveTime: performance.now(),
    spinVel: 0,
  });

  if (state.faceSelected) {
    updateMouseVector(x, y);
    raycaster.setFromCamera(mouse, camera);
    const [hit] = raycaster.intersectObjects(hitboxGroup.children, false);

    if (hit) {
      const rect = renderer.domElement.getBoundingClientRect();
      const center = cube.getWorldPosition(new THREE.Vector3()).project(camera);

      state.dragPivX = rect.left + ((center.x + 1) * rect.width) / 2;
      state.dragPivY = rect.top + ((1 - center.y) * rect.height) / 2;
      if (!state.activeRotGroup) {
        createFaceRot(hit.object.name, cube);
      }
    }
  }

  state.targetRotY ??= camPiv.rotation.y;
  state.targetRotX ??= camPivX.rotation.x;
});

cubeRender.addEventListener("pointermove", (e) => {
  spinnyBoi(e);
});

// reciever to setup the website after loading screen is clicked
window.addEventListener("setupShit", () => {
  setupSounds();
  textInteraction();
  for (const piece of pieces) {
    // cache the materials
    piece.traverse((child) => {
      if (child.material?.targetCol) {
        properties.animatedMaterials.push(child.material);
      }
    });
  }
});

await initAuth();
loadLeaderboard();
