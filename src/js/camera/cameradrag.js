import * as THREE from "three";
import { getCoordinates } from "../helper/mouseCoords";
import { state } from "../helper/state";

const lerpAlpha = 0.3;

// FINALLY SEPERATED FUNCTION WOOOOOOOOO BABYEEYEYEYE
export function rotateCamera(camPiv, camPivX, disable) {
  if (state.isMouseDown && state.mouseMoved) {
    state.currVelY += (state.rotY - state.currVelY) * lerpAlpha;
    state.currVelX += (state.rotX - state.currVelX) * lerpAlpha;
    state.mouseMoved = false;
    state.rotX = 0;
    state.rotY = 0;
  } else {
    state.currVelY *= 0.95;
    state.currVelX *= 0.95;
  }

  if (state.targetRotY === null) state.targetRotY = camPiv.rotation.y;
  if (state.targetRotX === null) state.targetRotX = camPivX.rotation.x;

  if (!disable) {
    state.targetRotY += state.currVelY;
    state.targetRotX += state.currVelX;
  }
  if (state.targetRotY !== null) {
    const diffY = Math.atan2(
      Math.sin(state.targetRotY - camPiv.rotation.y),
      Math.cos(state.targetRotY - camPiv.rotation.y),
    );
    camPiv.rotation.y += diffY * 0.3;
  }

  if (state.targetRotX !== null) {
    const diffX = Math.atan2(
      Math.sin(state.targetRotX - camPivX.rotation.x),
      Math.cos(state.targetRotX - camPivX.rotation.x),
    );
    camPivX.rotation.x += diffX * 0.3;
  }
}

export function setCameraRot(x, y) {
  // im tired if inputing in radians so we convert it to dgrees here!
  state.targetRotX = x * (Math.PI / 180);
  state.targetRotY = y * (Math.PI / 180);
}

export function maekCamDrag(cubeRender) {
  cubeRender.addEventListener("pointerdown", (e) => {
    if (state.activeRotGroup) return;

    state.isMouseDown = true;
    state.mouseMoved = false;

    const { x, y } = getCoordinates(e);
    state.lastX = x;
    state.lastY = y;

    cubeRender.style.cursor = "grabbing";
  });
  cubeRender.addEventListener("pointermove", (e) => {
    if (!state.isMouseDown || state.activeRotGroup) return;
    const { x: currMouseX, y: currMouseY } = getCoordinates(e);
    const deltaX = currMouseX - state.lastX;
    const deltaY = currMouseY - state.lastY;

    if (Math.abs(deltaX) > 0 || Math.abs(deltaY) > 0) {
      state.isDragging = true;
      state.mouseMoved = true;
      state.rotY = -deltaX * 0.01;
      state.rotX = -deltaY * 0.01;
    } else {
      state.rotY *= 0.5;
      state.rotX *= 0.5;
    }
    state.lastX = currMouseX;
    state.lastY = currMouseY;
  });

  const stopDraggin = () => {
    state.isMouseDown = false;
    state.isDragging = false;
    cubeRender.style.cursor = "grab";
  };

  window.addEventListener("pointerup", stopDraggin);
  window.addEventListener("pointercancel", stopDraggin);
}
