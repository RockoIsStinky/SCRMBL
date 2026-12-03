import * as THREE from "three";

import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/Addons.js";

export function setupPostProcessing(scene, composer, camera, windowPx) {
  const gtaoPass = new GTAOPass(scene, camera, windowPx, windowPx);
  gtaoPass.output = GTAOPass.OUTPUT.Default;
  gtaoPass.gtaoSampleRatio = 0.5;
  gtaoPass.blendIntensity = 0.9;
  gtaoPass.clearColor = new THREE.Color(0x000000);
  gtaoPass.clearAlpha = 0;

  gtaoPass.updateGtaoMaterial({
    radius: 0.1,
    distanceExponent: 1,
    thickness: 0.4,
  });

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.06,
    0.04,
    0.1,
  );

  composer.addPass(bloomPass);
  composer.addPass(gtaoPass);
  composer.addPass(new OutputPass());
}
