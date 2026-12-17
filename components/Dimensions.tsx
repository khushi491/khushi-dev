"use client";
import {
  useRef,
  useState,
  useEffect,
  type CSSProperties,
  type ReactNode,
} from "react";
import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import Image from "next/image";
import { projects, events } from "../lib/data";

export function Cube({ number = 3 }: { number?: number }) {
  const [side, top] = [1, 2, 3].filter((n) => n !== number && n !== 7 - number);
  const slots = ["", "4", "26", "246", "0268", "02468", "023568"];
  return (
    <span className="dimensionCube" aria-hidden>
      {[number, side, top, 7 - number, 7 - side, 7 - top].map((n, i) => (
        <i key={i}>
          {Array.from(slots[n], (j) => (
            <b
              key={j}
              style={{
                gridRow: 1 + Math.floor(+j / 3),
                gridColumn: 1 + (+j % 3),
              }}
            />
          ))}
        </i>
      ))}
    </span>
  );
}
export function Layers() {
  return (
    <div className="specimen" aria-hidden>
      <div className="slices">
        {Array.from({ length: 6 }, (_, i) => (
          <div
            key={i}
            className="slice"
            style={
              {
                "--level": i - 2.5,
                "--offset": -i * 100 + "%",
              } as CSSProperties
            }
          >
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
        ))}
      </div>
    </div>
  );
}
export function Gallery({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, set] = useState(0);
  function go(i: number) {
    const el = ref.current!;
    const ratio = i / (projects.length - 1);
    if (el.clientHeight <= innerHeight) return;
    window.scrollTo({
      top:
        el.getBoundingClientRect().top +
        scrollY +
        ratio * (el.offsetHeight - innerHeight),
      behavior: "smooth",
    });
  }
  useEffect(() => {
    const el = ref.current!;
    const motion = matchMedia(
      "(min-width: 1024px) and (min-height: 690px) and (prefers-reduced-motion: no-preference)",
    );
    const rail = el.querySelector<HTMLElement>(".film")!;
    const cards = Array.from(el.querySelectorAll("article"));
    function update() {
      if (!motion.matches) {
        rail.style.removeProperty("transform");
        return;
      }
      const progress = Math.min(
        1,
        Math.max(
          0,
          -el.getBoundingClientRect().top / (el.offsetHeight - innerHeight),
        ),
      );
      const frame = progress * (cards.length - 1);
      set(Math.round(frame));
      rail.style.transform = "translate3d(" + -frame * 100 + "%,0,0)";
      cards.forEach((card, i) =>
        card.style.setProperty(
          "--distance",
          String(Math.max(-1, Math.min(1, i - frame))),
        ),
      );
    }
    function focus(e: FocusEvent) {
      if (!motion.matches) return;
      const i = cards.findIndex((c) => c.contains(e.target as Node));
      if (
        i >= 0 &&
        Math.abs(cards[i].getBoundingClientRect().left) > innerWidth * 0.23
      )
        go(i);
    }
    function restore() {
      const i = projects.findIndex((p) => location.hash === "#frame-" + p.slug);
      if (i < 0) return;
      if (!motion.matches) cards[i].scrollIntoView();
      else
        window.scrollTo(
          0,
          el.getBoundingClientRect().top +
            scrollY +
            (i * (el.offsetHeight - innerHeight)) / (cards.length - 1),
        );
      update();
    }
    restore();
    update();
    window.addEventListener("hashchange", restore);
    el.addEventListener("focusin", focus);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    motion.addEventListener("change", update);
    return () => {
      window.removeEventListener("hashchange", restore);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      el.removeEventListener("focusin", focus);
      motion.removeEventListener("change", update);
    };
  }, []);
  return (
    <div ref={ref} className="galleryRun">
      {projects.map((p, i) => (
        <span
          key={p.slug}
          className="frameStop"
          id={"frame-" + p.slug}
          style={{
            top: "calc((100% - 100vh) * " + i / (projects.length - 1) + ")",
          }}
        />
      ))}
      <div className="cinema">
        <div className="galleryHead">
          <div>
            <small>02 / Portfolio</small>
            <h2>Selected work.</h2>
          </div>
          <div className="transport">
            <Cube number={2} />
            <button
              disabled={active === 0}
              aria-label="Previous project"
              onClick={() => go(active - 1)}
            >
              <ArrowLeft size={18} />
            </button>
            <span>
              0{active + 1} / 0{projects.length}
            </span>
            <button
              disabled={active === projects.length - 1}
              aria-label="Next project"
              onClick={() => go(active + 1)}
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
        <div className="film">{children}</div>
        <div className="chapters">
          {projects.map((p, i) => (
            <button
              key={p.slug}
              onClick={() => go(i)}
              aria-current={i === active ? "step" : undefined}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function EventPhotos({ event }: { event: number }) {
  const [index, set] = useState(0);
  const viewer = useRef<HTMLDialogElement>(null);
  const entry = events[event];
  const photos = entry.photos ?? [];
  if (!photos.length) return null;
  const change = (n: number) =>
    set((i) => (i + n + photos.length) % photos.length);
  return (
    <>
      <button
        className="photoFrame"
        aria-label={"Open " + entry.title + " photos"}
        onClick={() => viewer.current?.showModal()}
      >
        <Image
          unoptimized
          src={photos[0].src}
          width={1200}
          height={800}
          alt={photos[0].alt}
        />
        <Expand />
      </button>
      <dialog
        className="photoView"
        ref={viewer}
        aria-label={entry.title}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") change(1);
          if (e.key === "ArrowLeft") change(-1);
        }}
      >
        <button
          onClick={() => viewer.current?.close()}
          aria-label="Close gallery"
        >
          <X />
        </button>
        <Image
          src={photos[index].src}
          unoptimized
          width={1600}
          height={1000}
          alt={photos[index].alt}
        />
        <div>
          {photos.length > 1 && (
            <button aria-label="Previous photo" onClick={() => change(-1)}>
              <ArrowLeft />
            </button>
          )}
          <span>
            {entry.title}　{index + 1} / {photos.length}
          </span>
          {photos.length > 1 && (
            <button aria-label="Next photo" onClick={() => change(1)}>
              <ArrowRight />
            </button>
          )}
        </div>
      </dialog>
    </>
  );
}
