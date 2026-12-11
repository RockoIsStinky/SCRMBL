import * as THREE from "three";
import { getCoordinates } from "../helper/mouseCoords";
import { state } from "../helper/state";

let activeAxis = "x";
const rotSpeedClamp = 700; // the max rotation speed we can go (also the rotation is inverted rn, ima fix that)

const quarterTurn = Math.PI / 2;
let spinDecel = 4;

let getLayer;
let updateGroupPos;
let faceAxis;
let layerMultiplier;
let larp;
let onComplete;

export function initSpinnyBoi(functions) {
  getLayer = functions.getLayer;
  updateGroupPos = functions.updateGroupPos;
  faceAxis = functions.faceAxis;
  layerMultiplier = functions.layerMultiplier;
  larp = functions.larp;
  onComplete = functions.onComplete;
}
export function createFaceRot(faceKey, cube) {
  //maek rot layear aeaeaeae THIS IS TAKING FOREVER
  state.currSelectedFace = faceKey;
  activeAxis = faceAxis[faceKey] ?? "x";
  state.activeRotGroup = createRotGroup(faceKey, cube);
  state.targetLayerAngle = 0;
  state.spinVel = 0;
}
export function destroyFaceRot() {
  const group = state.activeRotGroup;
  if (!group) return;

  const cube = group.parent;
  if (!cube) return;

  group.updateMatrixWorld(true);

  for (const piece of [...group.children]) {
    cube.attach(piece);
  }

  cube.remove(group);

  state.activeRotGroup = null;
  state.faceSelected = false;
  state.targetLayerAngle = 0;
  state.spinVel = 0;
}

function createRotGroup(move, cube) {
  // js makes a group and put all the cube pieces of a certain face to this group for rotation
  // taken from the layerRot function, the final spin will be it's own helper function soon at spinnyBoi.js
  const group = new THREE.Group();
  cube.add(group);
  for (const piece of getLayer(move)) group.attach(piece);
  return group;
}

export function spinnyBoi(e) {
  if (!state.isMouseDown || !state.activeRotGroup) return;
  const { x: currMouseX, y: currMouseY } = getCoordinates(e);

  const now = performance.now();
  const moveDt = Math.max((now - state.lastMoveTime) / 1000, 1 / 240);
  state.lastMoveTime = now;

  const currAngle = Math.atan2(
    currMouseY - state.dragPivY,
    currMouseX - state.dragPivX,
  );
  const prevAngle = Math.atan2(
    state.lastY - state.dragPivY,
    state.lastX - state.dragPivX,
  );

  let delta = currAngle - prevAngle;
  if (delta > Math.PI) delta -= 2 * Math.PI;
  if (delta < -Math.PI) delta += 2 * Math.PI;

  const targetDelta = delta * layerMultiplier[state.currSelectedFace];
  state.targetLayerAngle += targetDelta;

  const sampleVelocity = targetDelta / moveDt;
  state.spinVel = THREE.MathUtils.clamp(
    state.spinVel * 0.8 + sampleVelocity * 0.2,
    -rotSpeedClamp,
    rotSpeedClamp,
  );

  state.lastX = currMouseX;
  state.lastY = currMouseY;
}

export function bongCore(frameDt) {
  // phill
  if (!state.activeRotGroup || !state.faceSelected) return;

  if (!state.isMouseDown) {
    if (Math.abs(state.spinVel) >= 0.002) {
      state.targetLayerAngle += state.spinVel * frameDt;
    } else {
      state.spinVel = 0;
      let targetTurn =
        Math.round(state.targetLayerAngle / quarterTurn) * quarterTurn;

      const t = 1 - Math.exp(-12 * frameDt);
      state.targetLayerAngle = larp(state.targetLayerAngle, targetTurn, t);
      state.activeRotGroup.rotation[activeAxis] = state.targetLayerAngle;
      // once we get close enough
      if (Math.abs(state.targetLayerAngle - targetTurn) <= 1e-3) {
        // the perfect pid dt (close enough atleast)
        const snappedTurns = Math.round(state.targetLayerAngle / quarterTurn);
        const snappedAngle = snappedTurns * quarterTurn;

        state.targetLayerAngle = snappedAngle;
        state.activeRotGroup.rotation[activeAxis] = snappedAngle;
        updateGroupPos(state.activeRotGroup, activeAxis, snappedTurns);

        state.faceSelected = false;
        state.finished = true;

        destroyFaceRot();

        onComplete?.();
        return;
      }
    }

    if (state.spinVel > 0) {
      state.spinVel = Math.max(0, state.spinVel - spinDecel * frameDt);
    } else {
      state.spinVel = Math.min(0, state.spinVel + spinDecel * frameDt);
    }
  }

  state.activeRotGroup.rotation[activeAxis] = larp(
    state.activeRotGroup.rotation[activeAxis],
    state.targetLayerAngle,
    0.8,
  );
}
