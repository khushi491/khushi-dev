"use client";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { useRef, useMemo, useEffect, useLayoutEffect } from "react";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Opening } from "./Opening";
import { Flight, project } from "./Flight";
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
// Bake all 21 placements once. Each surface now takes one draw per scene.
function inlays(source: T.BufferGeometry) {
  const parts = patterns.flatMap((pattern, i) =>
    pattern.split("").map((j) =>
      source
        .clone()
        .translate(
          ((+j % 3) - 1) * 0.535,
          (Math.floor(+j / 3) - 1) * 0.535,
          1.003,
        )
        .applyQuaternion(targets[i].clone().invert()),
    ),
  );
  const combined = mergeGeometries(parts);
  parts.forEach((p) => p.dispose());
  source.dispose();
  return combined;
}
const rim = inlays(new T.RingGeometry(0.15, 0.171, 48));
const pip = inlays(new T.CircleGeometry(0.15, 48));
type Props = {
  active: boolean;
  end: boolean;
  choice: number;
  select: (n: number) => void;
  reduced: boolean;
  reveal: (n: number) => void;
  anchor: React.RefObject<HTMLDivElement | null>;
  complete: (n: number) => void;
};
function Model({
  end,
  choice,
  select,
  reduced,
  complete,
  reveal,
  anchor,
}: Props) {
  const root = useRef<T.Group>(null!),
    shell = useRef<T.Group>(null!),
    light = useRef<T.PointLight>(null!);
  const material = useLoader(T.TextureLoader, "/marble.webp");

  const ref = useRef(
    useMemo(
      () => ({
        opening: null as Opening | null,
        flight: null as Flight | null,
        phase: 0,
        face: -1,

        finished: false,
        initialized: false,
        id: -1,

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
      state.opening?.dispose();
      state.opening = null;
      state.flight?.dispose();
    };
  }, [material]);
  // Navigation can suspend the frame loop before the next tick.
  useLayoutEffect(() => {
    const s = ref.current;
    if (choice < 0 && s.face >= 0) {
      // Retain the last rendered orientation, including on cancellation.
      s.q.copy(root.current.quaternion);
      s.face = -1;
      s.flight?.dispose();
      s.flight = null;
    }
  }, [choice]);
  // Input updates the target only. This loop alone owns the visible transform.
  useFrame(({ camera, pointer, size, gl }, delta) => {
    const s = ref.current,
      r = root.current,
      dt = Math.min(delta, 0.08);
    const damp = 1 - Math.exp(-14 * dt);
    const rect = anchor.current!.getBoundingClientRect();
    const cam = camera as T.PerspectiveCamera;
    const html = document.documentElement;
    if (!s.initialized) {
      r.quaternion.copy(s.q);
      s.initialized = true;
      if (end && !reduced) {
        s.opening = new Opening(shell.current, r, gl.getPixelRatio());
      } else if (!end && html.dataset.opening && !reduced && !location.hash) {
        s.opening = new Opening(shell.current, r, gl.getPixelRatio());
        try {
          sessionStorage.dice = "1";
        } catch {}
      } else if (!end) delete html.dataset.opening;
    }
    if (end && s.opening) {
      if (reduced || choice >= 0 || s.opening.reconstruct(delta)) {
        s.opening.dispose();
        s.opening = null;
      }
    } else if (s.opening) {
      if (
        html.dataset.opening &&
        !reduced &&
        choice < 0 &&
        !s.opening.frame(
          delta,
          r,
          cam,
          rect,
          size.width,
          size.height,
          s.q,
          light.current,
          anchor.current!.parentElement!,
        )
      )
        return;
      s.opening.dispose();
      s.opening = null;
      delete html.dataset.opening;
      for (const key of ["--entry", "--studio", "--glow"])
        anchor.current!.parentElement!.style.removeProperty(key);
      r.quaternion.copy(s.q);
      r.position.y = 0;
    }
    if (choice >= 0) {
      if (!s.flight) {
        s.face = choice;
        s.drag = false;
        s.finished = false;
        s.flight = new Flight(
          gl.domElement.closest(".flight-layer")!,
          rect,
          r,
          size.width,
          size.height,
          end,
        );
      }
      const done = s.flight.sample(
        delta,
        r,
        cam,
        targets[choice],
        size.width,
        size.height,
        () => reveal(choice),
      );
      if (done && !s.finished) {
        s.finished = true;
        complete(choice);
      }
    } else {
      project(
        cam,
        size.width,
        size.height,
        rect.x + rect.width / 2,
        rect.y + rect.height / 2,
        rect.width,
        6,
      );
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
      r.position.y = reduced
        ? 0
        : T.MathUtils.lerp(
            r.position.y,
            0.055 * Math.sin(s.phase * 1.55),
            damp,
          );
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
    light.current.intensity = 46;
  });
  return (
    <>
      <ambientLight intensity={0.75} />
      <pointLight ref={light} position={[-2, 4, 3]} />
      <directionalLight position={[4, 2, -3]} intensity={4} />
      <directionalLight position={[-3, 1, 4]} intensity={1.6} />
      <group ref={root}>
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
              map-colorSpace={T.SRGBColorSpace}
              roughness={0.36}
              metalness={0.08}
            />
          </RoundedBox>
          <mesh geometry={rim} name="rims">
            <meshStandardMaterial color="#444" roughness={0.38} />
          </mesh>
          <mesh geometry={pip} name="pips">
            <meshStandardMaterial color="white" emissive="#aaa" />
          </mesh>
        </group>
      </group>
    </>
  );
}
export default function Scene(p: Props) {
  return (
    <div
      className="flight-layer"
      style={{ visibility: p.active ? "visible" : "hidden" }}
    >
      {Array.from({ length: 14 }, (_, i) => (
        <i key={i} />
      ))}
      <Canvas
        eventSource={p.anchor as React.RefObject<HTMLDivElement>}
        eventPrefix="client"
        frameloop={p.active ? "always" : "never"}
        dpr={[
          1,
          navigator.hardwareConcurrency <= 4 || innerWidth < 760 ? 1 : 1.5,
        ]}
        camera={{ position: [0, 0, 6], fov: 40, near: 0.12, far: 20 }}
        gl={{ alpha: true, antialias: true }}
      >
        <Model {...p} />
      </Canvas>
    </div>
  );
}
