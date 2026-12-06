import * as THREE from "three";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
export function setupLight(scene) {
  // the lighting is one of my favorite parts :D
  scene.fog = new THREE.FogExp2(0x0c0a09, 0.15);

  RectAreaLightUniformsLib.init();

  // all the fancy lighting, the reason why i use rect light is because the reflection is super neat and nice
  const warmAmbient = new THREE.AmbientLight(0x2d1810, 10);
  scene.add(warmAmbient);

  const backLight = new THREE.RectAreaLight(0xedbb5c, 10, 1.2, 2);
  backLight.position.set(1, 0, -1.4);
  backLight.lookAt(0, -1.2, 0);
  scene.add(backLight);

  const frontLight = new THREE.RectAreaLight(0xffb300, 20, 1.2, 2);
  frontLight.position.set(-2, 1, 1.4);
  frontLight.lookAt(0, -1.2, 0);
  scene.add(frontLight);

  const bottomLight = new THREE.RectAreaLight(0xfad29d, 5, 0.7, 10);
  bottomLight.position.set(0, -2, 0);
  bottomLight.lookAt(0, 0, 0);
  scene.add(bottomLight);

  const goldenSun = new THREE.DirectionalLight(0xffe0ad, 10.0); // me in japan
  goldenSun.position.set(-5, 10, 4);
  scene.add(goldenSun);
}
