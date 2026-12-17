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
        gsap.utils.toArray<HTMLElement>("#work figure").forEach((el) =>
          gsap.fromTo(
            el,
            { clipPath: "inset(10% 5% 10% 5%)", rotateX: 5 },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              rotateX: 0,
              scrollTrigger: {
                trigger: el,
                start: "top 95%",
                end: "center 58%",
                scrub: 0.4,
              },
            },
          ),
        );
        gsap.utils.toArray<HTMLElement>(".job").forEach((el) =>
          ScrollTrigger.create({
            trigger: el,
            start: "top 62%",
            end: "bottom 38%",
            toggleClass: "current",
          }),
        );
        document
          .querySelectorAll("section h2,.job,.win,.bio p,article")
          .forEach((el) =>
            gsap.from(el, {
              y: 30,
              duration: 0.65,
              scrollTrigger: { trigger: el, start: "top 96%" },
            }),
          );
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
  return <div className="progress" />;
}
