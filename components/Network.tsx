"use client";
import { useState, useRef, useEffect } from "react";
import { Cube } from "./Dimensions";
import { projects } from "../lib/data";
const nodes: Record<string, [string, number, string][]> = {
  Frontend: [
    ["React", 4, "Compose the live signal view and conversational interface."],
    ["Next.js", 0, "Connect the payment UI to server-side routes."],
    ["TypeScript", 0, "Type the payment intent before execution."],
    ["JavaScript", 2, "Coordinate the search form and read-aloud controls."],
    ["HTML", 2, "Structure the study listings and coordinator view."],
    ["CSS", 2, "Adapt the listings to patient screens."],
    ["React Native", 5, "Build the driver app and its host mode."],
  ],
  Backend: [
    ["FastAPI", 3, "Expose the grant workbench to the agent service."],
    ["Python", 3, "Implement the advisory tools and validation checks."],
    ["Node.js", 2, "Serve the search and coordinator endpoints."],
    ["Express", 2, "Route clinical trial searches to the server."],
    ["WebSockets", 4, "Stream signal updates into the dashboard."],
  ],
  Databases: [
    ["PostgreSQL", 0, "Persist payment and wallet records."],
    ["Redis", 5, "Queue background jobs with BullMQ."],
    ["Prisma", 0, "Map application types to database records."],
    ["BigQuery", 3, "Traverse business dependencies in the property graph."],
  ],
  "AI Engineering": [
    ["MCP", 0, "Connect payment tools to the assistant."],
    ["Claude", 2, "Summarize study listings in plain language."],
    ["Gemini", 3, "Draft an advisory memo grounded in the business graph."],
    ["ADK", 3, "Orchestrate retrieval and assessment tools."],
    ["Human review", 1, "Keep booking authority with the operator."],
    [
      "Tool calling",
      0,
      "Convert a payment request into a structured operation.",
    ],
  ],
  Infrastructure: [
    ["Docker", 3, "Package the grant service for deployment."],
    ["GCP", 3, "Host the decision workbench on Cloud Run."],
    ["Kubernetes", 0, "Orchestrate the payment routing services."],
    ["Cloud Run", 3, "Serve the FastAPI application from a managed container."],
  ],
};
export default function Network() {
  const [category, choose] = useState("Frontend"),
    [active, set] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const list = nodes[category],
    [tech, project, why] = list[active],
    p = projects[project] ?? { name: "Nexvolt", slug: "nexvolt" };
  useEffect(() => {
    const el = ref.current!,
      motion = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0,
      t = 0,
      drag = false,
      x = 0,
      last = 0,
      visible = false;
    const buttons = Array.from(el.querySelectorAll("button")),
      lines = el.querySelectorAll("line"),
      sparks = el.querySelectorAll("circle");
    const startTime = performance.now();
    const rotation = Object.keys(nodes).indexOf(category) * 0.49;
    const coords = buttons.map(() => [0, 0]);
    function render(now: number) {
      const w = el.clientWidth,
        h = el.clientHeight;
      if (!motion.matches && !drag && !el.matches(":focus-within,:hover"))
        t += Math.min(now - last, 50) * 0.00013;
      last = now;
      buttons.forEach((button, i) => {
        const mix = motion.matches
          ? 1
          : 1 -
            Math.pow(1 - Math.min(1, Math.max(0, now - startTime) / 740), 3);
        const angle =
          (i * Math.PI * 2) / buttons.length + t + rotation - 0.48 * (1 - mix);
        const z = Math.sin(angle + rotation) * 0.72;
        const k = (0.58 + 0.42 * mix) / (1 - z * 0.15),
          a = w / 2 + Math.cos(angle) * w * (w < 400 ? 0.31 : 0.34) * k,
          b = h / 2 + Math.sin(angle) * h * 0.34 * k;
        button.style.transform =
          "translate3d(" +
          a +
          "px," +
          b +
          "px," +
          z * 65 +
          "px) translate(-50%,-50%)";
        coords[i][0] = a;
        coords[i][1] = b;
        const u = motion.matches ? 0.5 : (i * 0.37 + now * 0.00048) % 1;
        sparks[i].setAttribute("cx", String(w / 2 + (a - w / 2) * u));
        sparks[i].setAttribute("cy", String(h / 2 + (b - h / 2) * u));
        lines[i].setAttribute("x2", String(a));
        lines[i].setAttribute("y2", String(b));
      });
      coords.forEach(([a, b], i) => {
        const line = lines[buttons.length + i],
          next = coords[(i + 1) % coords.length];
        line.setAttribute("x1", String(a));
        line.setAttribute("y1", String(b));
        line.setAttribute("x2", String(next[0]));
        line.setAttribute("y2", String(next[1]));
      });
      if (visible && !motion.matches) raf = requestAnimationFrame(render);
    }
    function refresh() {
      cancelAnimationFrame(raf);
      render(performance.now());
    }
    function move(e: PointerEvent) {
      if (!drag) return;
      t += (e.clientX - x) * 0.009;
      x = e.clientX;
      if (motion.matches) refresh();
    }
    function start(e: PointerEvent) {
      if (e.target instanceof HTMLButtonElement) return;
      drag = true;
      x = e.clientX;
      el.setPointerCapture(e.pointerId);
    }
    function stop() {
      drag = false;
    }
    const observer = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      refresh();
    });
    observer.observe(el);
    motion.addEventListener("change", refresh);
    window.addEventListener("resize", refresh);
    el.onpointermove = move;
    el.onpointerdown = start;
    el.onlostpointercapture = stop;
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", refresh);
      motion.removeEventListener("change", refresh);
      el.onpointermove = el.onpointerdown = el.onlostpointercapture = null;
    };
  }, [category]);
  return (
    <>
      <div className="switches">
        {Object.keys(nodes).map((k) => (
          <button
            key={k}
            aria-pressed={category === k}
            onClick={() => {
              choose(k);
              set(0);
            }}
          >
            {k}
          </button>
        ))}
      </div>
      <div className="orbitLayout">
        <div ref={ref} className="orbit lit">
          <svg width="100%" height="100%" aria-hidden>
            {list.map(([n]) => (
              <line key={n} x1="50%" y1="50%" />
            ))}
            {list.map(([n]) => (
              <line className="rim" key={"rim" + n} />
            ))}
            {list.map(([n]) => (
              <circle r="2" fill="white" key={"spark" + n} />
            ))}
          </svg>
          <em>
            <Cube />
          </em>
          {list.map(([n], i) => (
            <button key={n} aria-pressed={i === active} onClick={() => set(i)}>
              {n}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          <small>
            {category} / {tech}
          </small>
          <h3>{p.name}</h3>
          <p>{why}</p>
          <a
            className="under"
            href={
              project === 5
                ? "https://github.com/khushi491/Nexvolt"
                : "/projects/" + p.slug + "/"
            }
          >
            Explore the project ↗
          </a>
        </div>
      </div>
    </>
  );
}
