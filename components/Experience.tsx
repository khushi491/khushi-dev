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
import { ids, names, skills } from "../lib/data";
let scrollEngine: import("lenis").default | undefined;
const icons = [Dice1, Dice2, Dice3, Dice4, Dice5, Dice6];
const Scene = dynamic(() => import("./three/Scene"), {
  ssr: false,
  loading: () => <div className="still" />,
});
class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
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
    [intro, play] = useState(false),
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
      if (e.isIntersecting && !box.current?.querySelector("canvas"))
        setReady(!!document.createElement("canvas").getContext("webgl2"));
    });
    observer.observe(box.current!);
    let timer = 0;
    const frame = requestAnimationFrame(() => {
      try {
        if (!m.matches && (end || (!location.hash && !sessionStorage.dice))) {
          play(true);
          if (!end) {
            sessionStorage.dice = "1";
            timer = window.setTimeout(() => play(false), 2850);
          }
        }
      } catch {}
    });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      clearTimeout(timer);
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
      play(false);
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
    <div className={end ? "closing" : intro ? "hero opening" : "hero"}>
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
                intro={intro && !reduced}
                select={choose}
                complete={complete}
              />
            </Boundary>
          ) : (
            <div className="still" />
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
                    title={names[i]}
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
          {intro && (
            <button className="skip" onClick={() => play(false)}>
              Skip intro
            </button>
          )}
        </>
      )}
    </div>
  );
}
export function Network() {
  const [index, pick] = useState(0);
  return (
    <>
      <div className="tabs">
        {Object.keys(skills).map((s, i) => (
          <button key={s} aria-pressed={index === i} onClick={() => pick(i)}>
            {s}
          </button>
        ))}
      </div>
      <div className="network">
        {Object.values(skills).map((v, i) => (
          <div key={i} className={index === i ? "lit" : ""}>
            {v.split(",").map((x) => (
              <span key={x}>{x}</span>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
const steps = [
  [
    "User intent",
    "“Prepare a review for invoice A17 if the freight charges differ.”",
  ],
  [
    "Agent",
    "A retrieval agent finds the bill of lading and invoice in the sample records. A second agent compares their line items.",
  ],
  [
    "Tool selection",
    "The coordinator selects the allowed MCP tool draft_exception. Booking and payment tools are outside its permissions.",
  ],
  [
    "Deterministic execution",
    "Code compares 125000 cents with 110000 cents. The $150 difference triggers a draft. Approve creating a simulated review?",
  ],
  [
    "Validation",
    "The validator checks the invoice ID, amounts and approval record against the retrieved documents.",
  ],
  [
    "Result",
    "Review A17 created in this simulation. No payment or booking was made.",
  ],
];
export function Lab() {
  const [s, next] = useState(0);
  return (
    <div className="lab">
      <small>Interactive demonstration / Freight review</small>
      <ol>
        {steps.map(([name], i) => (
          <li key={name} aria-current={i === s ? "step" : undefined}>
            0{i + 1} / {name}
          </li>
        ))}
      </ol>
      <p aria-live="polite">{steps[s][1]}</p>
      <button className="pill" onClick={() => next((s + 1) % 6)}>
        {
          [
            "Run simulation",
            "Select tool",
            "Calculate difference",
            "Approve draft",
            "Show result",
            "Restart",
          ][s]
        }{" "}
        →
      </button>
      {s === 3 && (
        <button className="ml-6" onClick={() => next(0)}>
          Cancel
        </button>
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
        document
          .querySelectorAll("section h2,.job,.win,.bio p,article")
          .forEach((el) =>
            gsap.from(el, {
              opacity: 0.15,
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
