export function delay(ms) {
  // neat delay
  return new Promise((resolve) => setTimeout(resolve, ms));
}
// haha get it? like lerp to larp hahaha larp larp larp sahur
export function larp(start, end, alpha) {
  return start + (end - start) * alpha;
}
