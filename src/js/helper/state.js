export const state = {
  isMouseDown: false,
  isDragging: false,
  activeRotGroup: null,
  currSelectedFace: null,

  lastX: 0,
  lastY: 0,
  lastMoveTime: 0,

  dragPivX: 0,
  dragPivY: 0,

  targetLayerAngle: 0,
  spinVel: 0,

  rotX: 0,
  rotY: 0,
  currVelX: 0,
  currVelY: 0,

  targetRotX: null,
  targetRotY: null,

  faceSelected: false,
  finished: false,

  mouseMoved: false,
};
