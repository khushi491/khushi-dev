import * as T from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import { project } from "./Flight";

// A shared die-space field ties each fragment's erosion to its particle's launch.
const field = `
float grain(vec3 p){
  vec3 q=fract(p*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float threshold(vec3 p){
  return .48+.21*p.x+.10*p.y+.09*sin(p.y*7.+p.z*5.)+.19*(grain(floor(p*62.))-.5);
}
float wave(float t){
  return smoothstep(.65,1.49,t)-smoothstep(1.59,2.58,t);
}`;
const vertexShader =
  field +
  `
uniform float seconds;
uniform float density;
uniform float returning;
varying float alpha; varying float shard;
void main(){
  float t=seconds;
  float key=threshold(position);
  float seed=grain(position*719.);
  float phase=seed*6.283185;
  float pulse=wave(t)-key;
  float release=smoothstep(-.03,.52,pulse);
  vec3 dir=normalize(position+vec3(sin(phase),cos(phase*3.),sin(phase*5.))*.72);
  vec3 curl=vec3(sin(phase+t*4.),cos(phase+t*3.),sin(3.*t-phase));
  vec3 p=position+release*(dir*(.35+seed*1.35)+.43*curl);
  p.xy+=release*.18*vec2(sin(10.*position.y+t*5.),cos(8.*position.x-t*4.));
  float spin=returning*release*release*(1.75+seed*2.6);
  p.xy=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*p.xy;
  p.xy*=1.+returning*release*1.3;
  vec4 mv=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*mv;
  gl_PointSize=clamp(density*(1.6+2.*seed)*(1.-.39*release)*6./max(1.,-mv.z),1.,5.);
  shard=returning*step(.94,seed)*smoothstep(.0,.6,release);
  gl_PointSize*=1.+shard*1.7;
  alpha=smoothstep(-.095,.04,pulse)*(.46+.52*seed)*(1.-.45*release);
}`;
const fragmentShader = `
varying float alpha; varying float shard;
void main(){
 vec2 d=abs(gl_PointCoord-.5);
 float r=mix(length(d),max(d.x,d.y),shard);
 gl_FragColor=vec4(vec3(1.),alpha*(1.-smoothstep(.08,.5,r)));
}`;
const ease = T.MathUtils.smootherstep;
export const lengthSeconds = 2.82;

export class Opening {
  private returning = { value: 0 };
  private seconds = { value: 0 };
  private start = new T.Quaternion().setFromEuler(
    new T.Euler(0.16, -1.52, 0.14, "ZXY"),
  );
  private warmed = false;
  private started = false;
  private cloud: T.Points<T.BufferGeometry, T.ShaderMaterial>;
  private elapsed = 0;
  constructor(shell: T.Group, root: T.Group, dpr: number) {
    shell.updateWorldMatrix(true, true);
    const inverse = new T.Matrix4().copy(shell.matrixWorld).invert();
    const samples: number[] = [];
    const point = new T.Vector3();
    const count =
      navigator.hardwareConcurrency <= 4
        ? 4200
        : innerWidth < 760
          ? 6000
          : 14500;
    shell.traverse((mesh) => {
      if (!(mesh instanceof T.Mesh)) return;
      const matrix = new T.Matrix4().multiplyMatrices(
        inverse,
        mesh.matrixWorld,
      );
      const sampler = new MeshSurfaceSampler(mesh).build();
      const n =
        mesh.name === "rims" || mesh.name === "pips"
          ? Math.round(count * 0.075)
          : count;
      for (let i = 0; i < n; i++) {
        sampler.sample(point);
        point.applyMatrix4(matrix);
        samples.push(point.x, point.y, point.z);
      }
      const material: T.MeshStandardMaterial = mesh.material;
      material.onBeforeCompile = (shader) => {
        shader.uniforms.seconds = this.seconds;
        shader.uniforms.toDie = { value: matrix };
        shader.vertexShader =
          "uniform mat4 toDie; varying vec3 diePos;\n" +
          shader.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\ndiePos=(toDie*vec4(position,1.)).xyz;",
          );
        shader.fragmentShader =
          field +
          "\nuniform float seconds; varying vec3 diePos;\n" +
          shader.fragmentShader.replace(
            "#include <clipping_planes_fragment>",
            "#include <clipping_planes_fragment>\nif(seconds<2.6 && threshold(diePos)<wave(seconds)) discard;",
          );
      };
      material.needsUpdate = true;
    });
    const geometry = new T.BufferGeometry();
    geometry.setAttribute("position", new T.Float32BufferAttribute(samples, 3));
    this.cloud = new T.Points(
      geometry,
      new T.ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        uniforms: {
          returning: this.returning,
          seconds: this.seconds,
          density: { value: dpr },
        },
      }),
    );
    this.cloud.frustumCulled = false;
    this.cloud.raycast = () => {};
    root.add(this.cloud);
  }
  // The closing scene retains its separate reconstruction on first scroll.
  reconstruct(dt: number) {
    this.elapsed += Math.min(dt, 0.1);
    this.returning.value = 1;
    this.seconds.value = 1.48 + this.elapsed * 0.7;
    return this.seconds.value >= 2.6;
  }
  frame(
    dt: number,
    root: T.Group,
    camera: T.PerspectiveCamera,
    rect: DOMRect,
    w: number,
    h: number,
    goal: T.Quaternion,
    light: T.PointLight,
    studio: HTMLElement,
  ) {
    // Render both shader programs once before starting the visible clock.
    if (this.started) this.elapsed += Math.min(dt, 0.16);
    this.started = this.warmed;
    this.warmed = true;
    const t = (this.seconds.value = this.elapsed);
    const html = document.documentElement;
    const move = ease(t, 1.04, 2.42);
    const x = T.MathUtils.lerp(w / 2, rect.x + rect.width / 2, move);
    const y = T.MathUtils.lerp(h / 2, rect.y + rect.height / 2, move);
    project(camera, w, h, x, y, rect.width, 6 + 0.94 * (1 - ease(t, 0, 0.85)));
    root.quaternion.slerpQuaternions(
      this.start,
      goal,
      1 - (1 - Math.min(1, t / lengthSeconds)) ** 2,
    );
    root.position.y = 0.32 * (1 - ease(t, 0, 0.86));
    light.intensity = 46 * ease(t, 0, 0.68);
    studio.style.setProperty("--entry", String(ease(t, 0, 0.52)));
    studio.style.setProperty("--studio", String(ease(t, 1.34, 2.55)));
    studio.style.setProperty(
      "--glow",
      String(0.24 * ease(t, 0, 0.62) * (1 - ease(t, 0.86, 1.74))),
    );
    if (t > 1.55 && html.dataset.opening !== "assemble")
      html.dataset.opening = "assemble";
    return t >= lengthSeconds;
  }
  dispose() {
    this.seconds.value = 3;
    this.cloud.removeFromParent();
    this.cloud.geometry.dispose();
    this.cloud.material.dispose();
  }
}
