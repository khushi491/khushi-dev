"use client";
import { useState, useEffect } from "react";
import { ids, links, names } from "../lib/data";
import { ArrowDownToLine, ChevronDown } from "lucide-react";
const stops = ["home", ...ids, "contact"],
  labels = ["Back to dice", ...names, "Contact"];
export default function IndexBar({ project = false }: { project?: boolean }) {
  const [index, set] = useState(0),
    [open, toggle] = useState(false);
  useEffect(() => {
    function scroll() {
      if (!project)
        set(
          stops.reduce(
            (a, id, i) =>
              (document.getElementById(id)?.getBoundingClientRect().top ??
                Infinity) <
              innerHeight * 0.4
                ? i
                : a,
            0,
          ),
        );
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") toggle(false);
    }
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("keydown", escape);
    };
  }, [project]);
  return (
    <aside
      aria-label="Portfolio sections"
      className={"indexBar " + (project || index ? "pinned" : "")}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) toggle(false);
      }}
    >
      <button aria-expanded={open} onClick={() => toggle(!open)}>
        <span key={index}>{project ? "Case study" : labels[index]}</span>{" "}
        <ChevronDown size={15} />
      </button>
      <a href={links.Résumé} download>
        Résumé <ArrowDownToLine size={15} />
      </a>
      {open && (
        <div>
          {stops.map((id, i) => (
            <a
              href={(project ? "/" : "") + "#" + id}
              key={id}
              aria-current={!project && index === i ? "location" : undefined}
              onClick={() => toggle(false)}
            >
              {labels[i]}
            </a>
          ))}
        </div>
      )}
    </aside>
  );
}
