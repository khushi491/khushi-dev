// node --experimental-transform-types tests/tumble.mjs
import assert from "node:assert/strict";
import * as T from "three";
import { Flight } from "../components/three/Flight.ts";

for (const [w, h] of [
  [1440, 900],
  [390, 844],
]) {
  for (const fps of [30, 60, 120]) {
    const layer = {
      style: {},
      querySelector: () => ({ style: {} }),
      querySelectorAll: () => [],
    };
    const side = w < 760 ? w * 0.9 : h * 0.76;
    const rect = {
      x: w * (w < 760 ? 0.5 : 0.72) - side / 2,
      y: h * 0.5 - side / 2,
      width: side,
      height: side,
    };
    const root = new T.Group();
    root.rotation.set(0.46, -0.62, -0.2);
    const camera = new T.PerspectiveCamera(40, w / h, 0.12, 20);
    const target = new T.Quaternion().setFromEuler(new T.Euler(0, Math.PI, 0));
    const flight = new Flight(layer, rect, root, w, h);
    const corners = new Set();
    let distance = 0,
      revealed = 0;
    for (let i = 1; i <= fps * 3; i++) {
      const prev = root.quaternion.clone();
      const done = flight.sample(1 / fps, root, camera, target, w, h, () => {
        revealed++;
        assert(root.quaternion.angleTo(target) < 1e-6);
      });
      camera.updateMatrixWorld();
      const center = root.position.clone().project(camera);
      if (Math.abs(center.x) > 0.26 && Math.abs(center.y) > 0.26)
        corners.add([Math.sign(center.x), Math.sign(center.y)].join());
      if (i / fps < 2.16 * 0.81) {
        const step = root.quaternion.clone().multiply(prev.clone().invert());
        assert([step.x, step.y, step.z].every((x) => Math.abs(x) > 1e-5));
        distance += prev.angleTo(root.quaternion);
      }
      if (done) break;
    }
    assert.equal(corners.size, 4);
    assert.equal(revealed, 1);
    assert(distance > 6 * Math.PI);
    console.log(
      w,
      fps,
      (distance / (2 * Math.PI)).toFixed(2),
      "turns before alignment",
    );
    flight.dispose();
  }
}
