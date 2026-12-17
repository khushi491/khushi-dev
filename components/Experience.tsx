"use client";
import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  Dices,
  Dice1,
  Dice2,
  Dice3,
  Dice4,
  Dice5,
  Dice6,
  MoveHorizontal,
  Globe,
} from "lucide-react";
import { ids, names } from "../lib/data";
let scrollEngine: import("lenis").default | undefined;
const icons = [Dice1, Dice2, Dice3, Dice4, Dice5, Dice6];
const Scene = dynamic(() => import("./three/Scene"), {
  ssr: false,
  loading: () => null,
});
class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  componentDidCatch() {
    delete document.documentElement.dataset.opening;
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <div className="still" /> : this.props.children;
  }
}
export function Stage({ end = false }: { end?: boolean }) {
  const anchor = useRef<HTMLDivElement>(null);
  const locked = useRef(-1);
  const box = useRef<HTMLDivElement>(null),
    [active, setActive] = useState(false),
    [ready, setReady] = useState(false),
    [choice, set] = useState(-1),
    [unsupported, fallback] = useState(false),
    [reduced, reduce] = useState(false);
  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)");
    function change() {
      reduce(m.matches);
    }
    change();
    m.addEventListener("change", change);
    const observer = new IntersectionObserver(([e]) => {
      setActive(e.isIntersecting);
      if ((!end || e.isIntersecting) && !checked) {
        checked = true;
        const gl = document.createElement("canvas").getContext("webgl2");
        if (gl) {
          gl.getExtension("WEBGL_lose_context")?.loseContext();
          setReady(true);
        } else {
          delete document.documentElement.dataset.opening;
          fallback(true);
        }
      }
    });
    let checked = false;
    observer.observe(box.current!);
    function interrupt() {
      if (!end) delete document.documentElement.dataset.opening;
    }
    window.addEventListener("scroll", interrupt, { passive: true });
    return () => {
      window.removeEventListener("scroll", interrupt);
      observer.disconnect();
      m.removeEventListener("change", change);
    };
  }, [end]);
  function reveal(n: number) {
    if (locked.current !== n) return;
    const id = end ? "home" : ids[n];
    const destination = document.getElementById(id)!;
    history.pushState(null, "", "#" + id);
    if (scrollEngine)
      scrollEngine.scrollTo(destination, { immediate: true, force: true });
    else destination.scrollIntoView({ behavior: "instant" });
    destination.focus({ preventScroll: true });
  }
  function complete(n: number) {
    if (locked.current !== n) return;
    locked.current = -1;
    set(-1);
  }
  function choose(n: number) {
    if (
      locked.current >= 0 ||
      document.documentElement.hasAttribute("data-flight")
    )
      return;
    locked.current = n;
    if (reduced || !active || !anchor.current?.querySelector("canvas")) {
      reveal(n);
      complete(n);
    } else {
      delete document.documentElement.dataset.opening;
      set(n);
    }
  }
  useEffect(() => {
    if (choice < 0) return;
    const html = document.documentElement;
    html.dataset.flight = "true";
    scrollEngine?.stop();
    const cancel = () => {
      locked.current = -1;
      set(-1);
    };
    window.addEventListener("popstate", cancel);
    return () => {
      window.removeEventListener("popstate", cancel);
      delete html.dataset.flight;
      scrollEngine?.start();
    };
  }, [choice]);
  return (
    <div className={end ? "closing" : "hero"}>
      {!end && (
        <div className="copy">
          <h1>
            KHUSHI
            <br />
            PARMAR
          </h1>
          <h2>
            AI Agent Engineer &<br />
            Full-Stack Developer
          </h2>
          <p>I build intelligent systems that turn ideas into action.</p>
          <div className="flex items-center gap-7">
            <a
              className="pill"
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                // Lenis handles bubbling anchors even when default navigation is prevented.
                e.stopPropagation();
                choose(Math.floor(Math.random() * 6));
              }}
            >
              <Dices size={19} />
              Roll to explore
            </a>
            <a className="under" href="#work">
              View my work <ArrowUpRight size={17} />
            </a>
          </div>
        </div>
      )}
      {end && (
        <button
          className="returnDie"
          onClick={() => choose(0)}
          aria-label="Return to the opening scene"
        >
          Back to dice ↑
        </button>
      )}
      <div className="art" ref={box}>
        <div className="dust" />
        <div className="floor" />
        <div className="die" ref={anchor} aria-hidden>
          {ready ? (
            <Boundary>
              <Scene
                active={active || choice >= 0}
                {...{ end, choice, reduced, anchor, reveal }}
                select={choose}
                complete={complete}
              />
            </Boundary>
          ) : (
            unsupported && <div className="still" />
          )}
        </div>
        {!end && (
          <small className="hint">
            <MoveHorizontal size={17} />
            {!ready
              ? "Choose a face below"
              : choice < 0
                ? "Drag to rotate · Click a face"
                : names[choice]}
          </small>
        )}
      </div>
      {!end && (
        <>
          <div className="base">
            <a href="#about">
              <ArrowDown size={16} />
              Scroll to discover
            </a>
            <div className="faces">
              {ids.map((id, i) => {
                const Icon = icons[i];
                return (
                  <a
                    key={id}
                    aria-label={names[i]}
                    data-tip={names[i]}
                    href={"#" + id}
                    onClick={(e) => {
                      e.preventDefault();
                      // Lenis handles bubbling anchors even when default navigation is prevented.
                      e.stopPropagation();
                      choose(i);
                    }}
                  >
                    <Icon size={21} strokeWidth={1.4} />
                  </a>
                );
              })}
            </div>
            <span>
              <Globe size={15} /> New York, NY
            </span>
          </div>
        </>
      )}
    </div>
  );
}
export function Motion() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let done = false,
      cleanup = () => {};
    Promise.all([
      import("gsap"),
      import("gsap/ScrollTrigger"),
      import("lenis"),
    ]).then(([{ gsap }, { ScrollTrigger }, { default: Lenis }]) => {
      if (done) return;
      gsap.registerPlugin(ScrollTrigger);
      const lenis = new Lenis({ autoRaf: true, anchors: true });
      scrollEngine = lenis;
      if (document.documentElement.hasAttribute("data-flight")) lenis.stop();
      lenis.on("scroll", ScrollTrigger.update);
      const ctx = gsap.context(() => {
        const mm = gsap.matchMedia();
        mm.add("(max-width: 760px)", () => {
          gsap
            .timeline({
              scrollTrigger: {
                trigger: ".specimen",
                start: "top bottom",
                end: "bottom top",
                scrub: 0.3,
              },
            })
            .fromTo(
              ".slices",
              { "--spread": 0 },
              { "--spread": 0.65, duration: 1 },
            )
            .to(".specimen", { "--fold": 1, duration: 1 }, 1.25);
        });
        mm.add("(min-width: 761px)", () => {
          gsap.fromTo(
            ".slices",
            { "--spread": 0, rotateZ: -20 },
            {
              "--spread": 1,
              rotateZ: -37,
              scrollTrigger: {
                trigger: "#about",
                start: "top 72%",
                end: "center 48%",
                scrub: 0.35,
              },
            },
          );
          gsap.to(".specimen", {
            "--fold": 1,
            scrollTrigger: {
              trigger: "#about",
              start: "center 38%",
              end: "bottom 10%",
              scrub: 0.35,
            },
          });
          gsap.utils.toArray<HTMLElement>(".win").forEach((el) => {
            gsap.fromTo(
              el,
              { z: -330, rotateY: el.matches(":nth-child(odd)") ? 19 : -19 },
              {
                z: 0,
                rotateY: 0,
                ease: "power2.out",
                scrollTrigger: {
                  trigger: el,
                  start: "top bottom",
                  end: "center 52%",
                  scrub: 0.45,
                },
              },
            );
          });
        });
        gsap.utils.toArray<HTMLElement>(".job,.bio p").forEach((el) => {
          ScrollTrigger.create({
            trigger: el,
            start: "top 65%",
            end: "bottom 36%",
            toggleClass: "current",
          });
          gsap.from(el, {
            rotateX: 14,
            y: 44,
            transformOrigin: "center bottom",
            scrollTrigger: {
              trigger: el,
              start: "top 100%",
              end: "top 65%",
              scrub: 0.36,
            },
          });
        });
        gsap.utils.toArray<HTMLElement>("section:not(#work) h2").forEach((el) =>
          gsap.from(el, {
            clipPath: "inset(0 0 100% 0)",
            yPercent: 24,
            scrollTrigger: {
              trigger: el,
              start: "top 99%",
              end: "top 72%",
              scrub: 0.34,
            },
          }),
        );
        gsap.from("#contact h2", {
          letterSpacing: ".045em",
          scrollTrigger: {
            trigger: "#contact",
            start: "top 78%",
            end: "bottom bottom",
            scrub: 0.48,
          },
        });
        gsap.utils.toArray<HTMLElement>(".win figure").forEach((el) =>
          gsap.from(el, {
            clipPath: "inset(0 32% 0 32%)",
            scrollTrigger: {
              trigger: el,
              start: "top 98%",
              end: "center 69%",
              scrub: 0.4,
            },
          }),
        );
        mm.add("(pointer:fine)", () => {
          const x = gsap.quickTo(".pointerMark", "x", {
            duration: 0.28,
            ease: "power3.out",
          });
          const y = gsap.quickTo(".pointerMark", "y", {
            duration: 0.28,
            ease: "power3.out",
          });
          const marker = document.querySelector<HTMLElement>(".pointerMark")!;
          const dust = document.querySelectorAll<HTMLElement>(".dust");
          const stage = document.querySelector<HTMLElement>(".specimen")!;
          let prev: HTMLElement | null = null;
          function move(e: PointerEvent) {
            const hit = (e.target as Element).closest<HTMLElement>(
              ".pill,.resume,.transport button",
            );
            if (prev && prev !== hit)
              gsap.to(prev, { x: 0, y: 0, duration: 0.42, overwrite: true });
            prev = hit;
            let mx = e.clientX,
              my = e.clientY;
            if (hit) {
              const b = hit.getBoundingClientRect(),
                dx = mx - b.x - b.width / 2,
                dy = my - b.y - b.height / 2;
              gsap.to(hit, {
                x: dx * 0.1,
                y: dy * 0.17,
                duration: 0.25,
                overwrite: true,
              });
              mx -= dx * 0.25;
              my -= dy * 0.25;
            }
            marker.style.visibility = "visible";
            x(mx);
            y(my);
            stage.style.setProperty(
              "--lean",
              (mx / innerWidth - 0.5) * 16 + "deg",
            );
            dust.forEach((el) =>
              el.style.setProperty(
                "--dust-x",
                (mx / innerWidth - 0.5) * 23 + "px",
              ),
            );
          }
          window.addEventListener("pointermove", move);
          return () => {
            window.removeEventListener("pointermove", move);
            if (prev) gsap.set(prev, { clearProps: "transform" });
          };
        });
        gsap.from(".track", {
          scaleY: 0,
          transformOrigin: "top",
          scrollTrigger: {
            trigger: "#experience",
            scrub: true,
            start: "top 65%",
            end: "bottom 80%",
          },
        });
      });
      cleanup = () => {
        ctx.revert();
        scrollEngine = undefined;
        lenis.destroy();
      };
    });
    return () => {
      done = true;
      cleanup();
    };
  }, []);
  return (
    <>
      <div className="progress" />
      <div className="pointerMark" aria-hidden />
    </>
  );
}
