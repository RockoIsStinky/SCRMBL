import * as THREE from "three";

import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/Addons.js";
import { bayerdither } from "../js/shaders/bayerdither";

export function setupPostProcessing(scene, composer, camera, windowPx) {
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.03,
    0.04,
    0.1,
  );

  composer.addPass(bloomPass);
  const outputPass = new OutputPass();
  composer.addPass(outputPass);
  composer.addPass(bayerdither(windowPx, windowPx, 1, 1.0, 8.0));
}
