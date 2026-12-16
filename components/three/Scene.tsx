"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { useRef, useMemo, useEffect, useLayoutEffect } from "react";
import * as T from "three";
const h = Math.PI / 2;
const angles: [number, number, number][] = [
  [-h, 0, 0],
  [0, -h, 0],
  [0, 0, 0],
  [0, Math.PI, 0],
  [0, h, 0],
  [h, 0, 0],
];
const up = new T.Vector3(0, 1, 0);
const targets = angles.map((a) =>
  new T.Quaternion().setFromEuler(new T.Euler(...a)).invert(),
);
const patterns = ["4", "26", "246", "0268", "02468", "023568"];
function marble() {
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  const ctx = c.getContext("2d")!,
    data = ctx.createImageData(1024, 1024);
  const table = Float32Array.from({ length: 65536 }, () => Math.random() - 0.5);
  function noise(x: number, y: number) {
    const i = Math.floor(x),
      j = Math.floor(y),
      u = x - i,
      v = y - j,
      k = i + 256 * j + 32768;
    return (
      (table[k & 65535] * (1 - u) + table[(k + 1) & 65535] * u) * (1 - v) +
      (table[(k + 256) & 65535] * (1 - u) + table[(k + 257) & 65535] * u) * v
    );
  }
  for (let i = 0; i < 1048576; i++) {
    const x = (i % 1024) / 230,
      y = (i >> 10) / 230;
    let n = 0;
    for (let f = 1; f < 512; f *= 2) n += noise(x * f, y * f) / f ** 0.89;
    const a = Math.abs(Math.sin(x * 2.1 + y * 3 + n * 3.1)),
      b = Math.abs(Math.sin(x * 5 - y * 2 + n * 4));
    data.data.fill(
      14 +
        13 * n +
        Math.random() * 8 +
        (95 * Math.exp(-a * 70) +
          20 * Math.exp(-a * 8) +
          52 * Math.exp(-b * 105)) *
          (0.65 + n),
      4 * i,
      4 * i + 3,
    );
    data.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(data, 0, 0);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
type Props = {
  active: boolean;
  intro: boolean;
  end: boolean;
  choice: number;
  select: (n: number) => void;
  reduced: boolean;
  complete: (n: number) => void;
};
function Model({ intro, end, choice, select, reduced, complete }: Props) {
  const root = useRef<T.Group>(null!),
    shell = useRef<T.Group>(null!),
    points = useRef<T.Points>(null!),
    light = useRef<T.PointLight>(null!);
  const material = useMemo(() => marble(), []);
  const ref = useRef(
    useMemo(
      () => ({
        time: 0,
        progress: 0,
        phase: 0,
        face: -1,
        panel: -1,
        startY: 0,
        finished: false,
        initialized: false,
        id: -1,
        from: new T.Quaternion(),
        target: new T.Quaternion(),
        step: new T.Quaternion(),
        euler: new T.Euler(),
        x: 0,
        y: 0,
        drag: false,
        dist: 0,
        q: new T.Quaternion().setFromEuler(
          new T.Euler(0.46, -0.62, -0.2, "ZXY"),
        ),
      }),
      [],
    ),
  );
  const particles = useMemo(() => {
    let seed = 54;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const p = [],
      a = [];
    for (let i = 0; i < (innerWidth < 720 ? 500 : 1600); i++) {
      const v = [i % 2 ? 1 : -1, i % 4 < 2 ? 1 : -1, i % 8 < 4 ? 1 : -1];
      v[i % 3] = rand() * 2 - 1;
      p.push(...v);
      a.push(...v.map(() => rand() * 10 - 5));
    }
    return {
      p: new Float32Array(p),
      a: new Float32Array(a),
      u: { t: { value: 0 } },
    };
  }, []);
  useEffect(() => {
    const state = ref.current;
    const release = () => {
      state.drag = false;
    };
    window.addEventListener("blur", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("lostpointercapture", release);
    return () => {
      window.removeEventListener("blur", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("lostpointercapture", release);
      material.dispose();
    };
  }, [material]);
  // Navigation can suspend the frame loop before the next tick.
  useLayoutEffect(() => {
    const s = ref.current;
    if (choice < 0 && s.face >= 0) {
      // Retain the last rendered orientation, including on cancellation.
      s.q.copy(root.current.quaternion);
      s.face = -1;
    }
  }, [choice]);
  // Input updates the target only. This loop alone owns the visible transform.
  useFrame(({ camera, pointer }, delta) => {
    const s = ref.current,
      r = root.current,
      dt = Math.min(delta, 0.08);
    const damp = 1 - Math.exp(-14 * dt);
    s.time += dt;
    const t = intro ? s.time : 5;
    (points.current.material as T.ShaderMaterial).uniforms.t.value = t;
    points.current.visible = t < 1.55;
    shell.current.scale.setScalar(T.MathUtils.smoothstep(t, 0.84, 1.32));
    if (!s.initialized) {
      r.quaternion.copy(s.q);
      s.initialized = true;
    }
    if (choice >= 0 && s.face < 0) {
      s.panel = s.face = choice;
      s.from.copy(r.quaternion);
      s.startY = r.position.y;
      s.drag = false;
      s.progress = 0;
      s.finished = false;
    }
    if (choice >= 0) {
      if (s.progress === 1 && !s.finished) {
        // The previous frame has actually presented the final pose.
        s.finished = true;
        complete(choice);
      }
      s.progress = reduced ? 1 : Math.min(1, s.progress + dt / 0.88);
      const turn = T.MathUtils.smootherstep(s.progress, 0, 0.81);
      r.quaternion.slerpQuaternions(s.from, targets[choice], turn);
      r.position.y = s.startY * (1 - turn);
    } else {
      s.progress = Math.max(0, s.progress - dt * 3);
      if (!s.drag && !reduced) {
        s.phase += dt;
        if (end)
          s.q.premultiply(s.step.setFromAxisAngle(up, dt * 0.25)).normalize();
      }
      s.target.copy(s.q);
      if (!s.drag && !reduced) {
        s.target.multiply(
          s.step.setFromEuler(
            s.euler.set(
              -pointer.y * 0.1,
              pointer.x * 0.12 + 0.07 * Math.sin(s.phase * 0.65),
              0,
              "YXZ",
            ),
          ),
        );
      }
      r.quaternion.slerp(s.target, reduced ? 1 : damp);
      const y =
        t < 1.65
          ? 0.55 - 0.75 * Math.pow(Math.max(0, t - 1.15) / 0.5, 2)
          : -0.2 * Math.exp(-(t - 1.65) * 5) * Math.cos((t - 1.65) * 17) +
            0.055 * Math.sin(s.phase * 1.55);
      r.position.y = reduced
        ? 0
        : t < 2.4
          ? y
          : T.MathUtils.lerp(r.position.y, y, damp);
    }
    const lift = T.MathUtils.smootherstep(s.progress, 0.68, 1);
    camera.position.z = 6 - 0.32 * T.MathUtils.smoothstep(s.progress, 0.24, 1);
    for (let i = 0; i < 6; i++) {
      const g = shell.current.children[i + 1];
      const selected = i === s.panel;
      const gap = lift * (selected ? 0.21 : 0.08);
      g.position.set(0, 0, 1 + gap).applyQuaternion(g.quaternion);
      g.scale.setScalar(1 + (selected ? 0.12 * lift : 0));
      // The rear surface must clear the rounded body before the plate is drawn.
      g.children[0].visible = gap > 0.026;
    }
    const lightX =
      s.drag || choice >= 0
        ? light.current.position.x
        : -2 + T.MathUtils.clamp(pointer.x, -1, 1) * 2;
    light.current.position.x = T.MathUtils.lerp(
      light.current.position.x,
      lightX,
      damp,
    );
    light.current.intensity = 46 * T.MathUtils.smoothstep(t, 0.85, 1.7);
  });
  return (
    <>
      <ambientLight intensity={0.75} />
      <pointLight ref={light} position={[-2, 4, 3]} />
      <directionalLight position={[4, 2, -3]} intensity={4} />
      <directionalLight position={[-3, 1, 4]} intensity={1.6} />
      <group ref={root}>
        <points ref={points}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[particles.p, 3]}
            />
            <bufferAttribute
              attach="attributes-start"
              args={[particles.a, 3]}
            />
          </bufferGeometry>
          <shaderMaterial
            depthWrite={false}
            transparent
            uniforms={particles.u}
            vertexShader="attribute vec3 start;uniform float t;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(mix(start,position,smoothstep(.0,1.,t)),1.);gl_PointSize=2.;}"
            fragmentShader="uniform float t;void main(){gl_FragColor=vec4(vec3(1.),.8*(1.-smoothstep(1.,1.55,t)));}"
          />
        </points>
        <group
          ref={shell}
          onPointerDown={(e) => {
            e.stopPropagation();
            if (choice >= 0 || ref.current.drag || !e.isPrimary) return;
            ref.current.q.copy(root.current.quaternion);
            Object.assign(ref.current, {
              id: e.pointerId,
              drag: true,
              x: e.clientX,
              y: e.clientY,
              dist: 0,
            });
            (e.target as Element).setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (
              !ref.current.drag ||
              ref.current.id !== e.pointerId ||
              choice >= 0
            )
              return;
            e.stopPropagation();
            const x = e.clientX - ref.current.x,
              y = e.clientY - ref.current.y;
            ref.current.dist += Math.hypot(x, y);
            ref.current.q
              .premultiply(
                ref.current.step.setFromEuler(
                  ref.current.euler.set(y * 0.009, x * 0.009, 0),
                ),
              )
              .normalize();
            ref.current.x = e.clientX;
            ref.current.y = e.clientY;
          }}
          onPointerCancel={() => (ref.current.drag = false)}
          onPointerUp={(e) => {
            e.stopPropagation();
            if (ref.current.id !== e.pointerId) return;
            if (choice < 0 && ref.current.drag && ref.current.dist < 6) {
              const n = e.point.clone();
              root.current.worldToLocal(n);
              const a = n.toArray().map(Math.abs);
              select(
                a[1] === Math.max(...a)
                  ? n.y > 0
                    ? 0
                    : 5
                  : a[0] > a[2]
                    ? n.x > 0
                      ? 4
                      : 1
                    : n.z > 0
                      ? 2
                      : 3,
              );
            }
            ref.current.drag = false;
          }}
        >
          <RoundedBox args={[2, 2, 2]} radius={0.16} smoothness={6}>
            <meshStandardMaterial
              map={material}
              roughness={0.36}
              metalness={0.08}
            />
          </RoundedBox>
          {angles.map((angle, i) => (
            <group key={i} rotation={angle}>
              <mesh visible={false} position-z={-0.012}>
                <boxGeometry args={[1.68, 1.68, 0.02]} />
                <meshStandardMaterial
                  map={material}
                  roughness={0.36}
                  metalness={0.08}
                />
              </mesh>
              {patterns[i].split("").map((j) => (
                <group
                  key={j}
                  position={[
                    ((+j % 3) - 1) * 0.535,
                    (Math.floor(+j / 3) - 1) * 0.535,
                    0.003,
                  ]}
                >
                  <mesh>
                    <ringGeometry args={[0.15, 0.171, 48]} />
                    <meshStandardMaterial color="#444" roughness={0.38} />
                  </mesh>
                  <mesh>
                    <circleGeometry args={[0.15, 48]} />
                    <meshStandardMaterial color="white" emissive="#aaa" />
                  </mesh>
                </group>
              ))}
            </group>
          ))}
        </group>
      </group>
    </>
  );
}
export default function Scene(p: Props) {
  return (
    <Canvas
      frameloop={p.active ? "always" : "never"}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 6], fov: 40, near: 0.5, far: 20 }}
      gl={{ alpha: true, antialias: true }}
    >
      <Model {...p} />
    </Canvas>
  );
}
