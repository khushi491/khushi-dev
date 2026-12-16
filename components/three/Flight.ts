import { gsap } from "gsap";
import * as T from "three";

const ease = T.MathUtils.smootherstep;
const axis = new T.Vector3(-0.48, 0.82, 0.32).normalize();
const tan = Math.tan(Math.PI / 9);
const duration = 2.16;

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
  private from = new T.Quaternion();
  private dots: HTMLElement[] = [];
  constructor(
    private layer: HTMLElement,
    rect: DOMRect,
    root: T.Group,
    w: number,
    h: number,
  ) {
    const x = (rect.x + rect.width / 2) / w,
      y = (rect.y + rect.height / 2) / h;
    this.side = rect.width;
    this.mobile = w < 760;
    this.startY = root.position.y;
    this.from.copy(root.quaternion);
    this.path.points = [
      new T.Vector3(x, y),
      new T.Vector3(this.mobile ? 0.69 : 0.81, this.mobile ? 0.42 : 0.3),
      new T.Vector3(this.mobile ? 0.32 : 0.235, this.mobile ? 0.24 : 0.59),
      new T.Vector3(this.mobile ? 0.41 : 0.34, this.mobile ? 0.39 : 0.71),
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
  sample(
    delta: number,
    root: T.Group,
    camera: T.PerspectiveCamera,
    target: T.Quaternion,
    w: number,
    h: number,
    reveal: () => void,
  ) {
    this.elapsed = Math.min(duration, this.elapsed + delta);
    this.tween?.time(this.elapsed);
    const t = this.clock.t;
    const wind = Math.sin(Math.PI * ease(t, 0, 0.31));
    const travel = ease(t, 0.08, 1.59);
    const align = ease(t, 0.11, 1.55);
    const speed = Math.sin(Math.PI * travel);
    this.path.getPointAt(travel, this.pos);
    const x = this.pos.x * w,
      y = this.pos.y * h;
    root.position.y = this.startY * (1 - align) - 0.045 * wind;
    root.quaternion.slerpQuaternions(this.from, target, align);
    const angle = 2 * Math.PI * ease(t, 0.06, 1.52) - 0.075 * wind;
    root.quaternion.premultiply(this.spin.setFromAxisAngle(axis, angle));
    root.rotateZ(0.36 * speed);
    // Grow by dollying until alignment. The flat interior extends to ±.84.
    // Cap the final dolly and enlarge the frustum projection on wide screens.
    const extent = Math.max(w, h);
    const side = Math.max(this.side, extent * 0.32);
    const finalZ = 1 + (0.73 * side) / (extent * tan);
    const approach = ease(t, 0.18, 1.77);
    const push = ease(t, 0.98, 1.78);
    const z = 6 + 0.13 * wind - 1.55 * approach - (4.45 - finalZ) * push;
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
      reveal();
    }
    if (t >= 1.75) this.covered = true;
    if (this.revealed) {
      const radius = 120 * ease(t, 1.76, duration);
      this.layer.style.maskImage =
        "radial-gradient(ellipse farthest-corner,transparent " +
        (radius - 19) +
        "%,black " +
        radius +
        "%)";
    }
    return t >= duration && this.revealed;
  }
  dispose() {
    this.tween?.kill();
    this.layer.style.maskImage = "";
    this.layer.style.backgroundColor = "";
    const canvas = this.layer.querySelector("canvas");
    if (canvas) canvas.style.filter = "";
    this.dots.forEach((dot) => (dot.style.opacity = "0"));
  }
}
