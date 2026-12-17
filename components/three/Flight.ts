import { gsap } from "gsap";
import * as T from "three";

const ease = T.MathUtils.smootherstep;

const tan = Math.tan(Math.PI / 9);
const duration = 2.16;
const capture = duration * 0.81;
const aligned = duration * 0.935;
const cover = duration * 0.95;

// A shifted perspective frustum preserves the original square camera's
// perspective anywhere on the screen, including on ultra-wide displays.
export function project(
  camera: T.PerspectiveCamera,
  w: number,
  h: number,
  x: number,
  y: number,
  side: number,
  z: number,
) {
  camera.position.z = z;
  camera.setViewOffset(side, side, side / 2 - x, side / 2 - y, w, h);
}

export class Flight {
  private path = new T.CatmullRomCurve3();
  private pos = new T.Vector3();
  private spin = new T.Quaternion();
  private clock = { t: 0 };
  private tween?: gsap.core.Tween;
  private elapsed = 0;
  private covered = false;
  private revealed = false;
  private side = 0;
  private mobile = false;
  private startY = 0;
  private orientation = new T.Quaternion();
  private omega = new T.Vector3();
  private integrated = 0;
  private handoff = 0;
  private rate = 0;
  private dots: HTMLElement[] = [];
  constructor(
    private layer: HTMLElement,
    rect: DOMRect,
    root: T.Group,
    w: number,
    h: number,
    private returning = false,
  ) {
    const x = (rect.x + rect.width / 2) / w,
      y = (rect.y + rect.height / 2) / h;
    this.side = rect.width;
    this.mobile = w < 760;
    this.startY = root.position.y;
    this.orientation.copy(root.quaternion);
    // Carry the launch pose into the throw. The bank changes with the last drag.
    const bank = root.quaternion.z * 0.055;
    const left = this.mobile ? 0.31 : 0.22;
    const right = 1 - left;
    this.path.points = [
      new T.Vector3(x, y),
      new T.Vector3(right + bank, 0.265),
      new T.Vector3(0.54, 0.38 + bank),
      new T.Vector3(left, 0.72),
      new T.Vector3(left - 0.025, 0.31 + bank),
      new T.Vector3(0.51, 0.36),
      new T.Vector3(right, 0.695 - bank),
      new T.Vector3(0.5, 0.5),
    ];
    if (returning)
      this.path.points = [
        new T.Vector3(x, y),
        new T.Vector3(0.47, 0.56),
        new T.Vector3(0.56, 0.4),
        new T.Vector3(0.5, 0.5),
      ];
    this.tween = gsap.to(this.clock, {
      t: duration,
      duration,
      ease: "none",
      paused: true,
    });
    this.dots = Array.from(layer.querySelectorAll("i"));
  }
  // Integrate in world space like a drag. Small midpoint steps keep the
  // changing spin axis independent of the display refresh rate.
  private tumble(t: number, root: T.Group, target: T.Quaternion) {
    const until = Math.min(t, capture);
    while (this.integrated < until) {
      const dt = Math.min(1 / 180, until - this.integrated);
      const mid = this.integrated + dt * 0.5;
      const speed =
        (this.mobile ? 0.87 : 1) * (1 - 0.25 * ease(mid, 0.9, capture));
      this.omega
        .set(
          -8.6 + 3.2 * Math.sin(4.1 * mid),
          12.4 + 2.9 * Math.cos(3.7 * mid),
          6.1 + 3.8 * Math.sin(5.2 * mid + 0.3),
        )
        .multiplyScalar(speed);
      this.rate = this.omega.length();
      const angle = this.rate * dt;
      this.orientation
        .premultiply(this.spin.setFromAxisAngle(this.omega.normalize(), angle))
        .normalize();
      this.integrated += dt;
    }
    root.quaternion.copy(this.orientation);
    if (t <= capture) return;
    // Coast into a fixed landing orientation. Interpolating from the same
    // snapshot avoids a shortest-arc reversal as the free spin passes 180°.
    const u = T.MathUtils.clamp((t - capture) / (aligned - capture), 0, 1);
    const coast = (aligned - capture) * u * (1 - u) ** 3;
    root.quaternion.slerp(target, ease(u, 0, 1));
    root.quaternion.premultiply(
      this.spin.setFromAxisAngle(this.omega, this.rate * coast),
    );
  }
  sample(
    delta: number,
    root: T.Group,
    camera: T.PerspectiveCamera,
    target: T.Quaternion,
    w: number,
    h: number,
    reveal: () => void,
  ) {
    this.elapsed += delta;
    this.tween?.time(this.elapsed);
    const t = this.clock.t;
    const u = Math.min(1, t / aligned);
    // Launch immediately, then shed translational momentum near the center.
    const travel = u + u * u * (1 - u);
    const speed = 1 - ease(t, capture - 0.14, aligned);
    this.path.getPointAt(travel, this.pos);
    const x = this.pos.x * w,
      y = this.pos.y * h;
    root.position.y = this.startY * (1 - ease(t, 0, 0.45));
    if (this.returning) {
      root.quaternion.slerpQuaternions(
        this.orientation,
        target,
        ease(t, 0, aligned),
      );
      root.rotateY(-Math.PI * 2 * ease(t, 0, aligned));
    } else this.tumble(t, root, target);
    const extent = Math.max(w, h);
    const side = Math.max(this.side, extent * 0.32);
    // Keep clear of the bounding sphere during the tumble. Once square
    // to the camera, the flat marble interior occupies ±.84 world units.
    const push = ease(t, capture, cover);
    const through = ease(t, aligned, duration);
    const finalZ = 1 + ((0.73 - 0.38 * through) * side) / (extent * tan);
    const z = T.MathUtils.lerp(6 - 1.62 * travel, finalZ, push);
    project(camera, w, h, x, y, T.MathUtils.lerp(this.side, side, push), z);
    this.layer.style.backgroundColor =
      "rgba(0,0,0," + 0.77 * ease(t, 0.1, 0.9) + ")";
    const canvas = this.layer.querySelector("canvas")!;
    canvas.style.filter =
      speed > 0.05 && !this.mobile ? "blur(" + speed * 1.25 + "px)" : "";
    this.dots.forEach((dot, i) => {
      this.path.getPointAt(Math.max(0, travel - (i + 1) * 0.021), this.pos);
      dot.style.transform =
        "translate3d(" +
        this.pos.x * w +
        "px," +
        (this.pos.y * h + Math.sin(i * 47) * 14) +
        "px,0)";
      dot.style.opacity = String(speed * (1 - i / this.dots.length) * 0.45);
    });
    if (this.covered && !this.revealed) {
      this.revealed = true;
      this.handoff = this.elapsed;
      reveal();
    }
    if (t >= cover) this.covered = true;
    // Let the actual full-bleed face continue through the lens. No aperture
    // or portal mask. Retain a short handoff even on a dropped frame.
    if (this.revealed) {
      this.layer.style.opacity = String(
        1 - ease(this.elapsed, this.handoff, this.handoff + 0.105),
      );
    }
    return this.revealed && this.elapsed >= this.handoff + 0.105;
  }
  dispose() {
    this.tween?.kill();
    this.layer.style.opacity = "";
    this.layer.style.backgroundColor = "";
    const canvas = this.layer.querySelector("canvas");
    if (canvas) canvas.style.filter = "";
    this.dots.forEach((dot) => (dot.style.opacity = "0"));
  }
}
