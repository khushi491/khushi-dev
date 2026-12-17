"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { Expand, X } from "lucide-react";
const captions: Record<string, string> = {
  arcpay: "ArcPay test wallets and multi-chain balances",
  trialfinder: "TrialFinder patient search and sample study results",
  "grant-advisor":
    "Grant advisor allocation workbench and business review queue",
};
const records = [
  ["A17", "1,250", "1,100", "+$150"],
  ["B08", "820", "820", "Matched"],
  ["C23", "560", "575", "−$15"],
];
function Manifest() {
  const [n, set] = useState(0);
  return (
    <div className="manifest">
      <small>FreightClaw / Simulated records</small>
      <svg viewBox="0 0 500 120" aria-hidden>
        <path
          d="M0 105H500M40 66H468L425 100H63ZM95 66V25H140V66M90 25V14H145V25M116 14V0"
          fill="none"
          stroke="currentColor"
        />
        {Array.from({ length: 36 }, (_, i) => (
          <rect
            key={i}
            x={154 + (i % 12) * 24}
            y={20 + Math.floor(i / 12) * 15}
            width="21"
            height="13"
            fill={Math.floor((i % 12) / 4) === n ? "white" : "#494949"}
          />
        ))}
      </svg>
      <div>
        {records.map(([id], i) => (
          <button key={id} aria-pressed={n === i} onClick={() => set(i)}>
            Load {id}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {["Invoice", "Freight bill", "Difference"].map((label, i) => (
          <span key={label}>
            {label}
            <b>
              {i < 2 ? "$" : ""}
              {records[n][i + 1]}
            </b>
          </span>
        ))}
      </div>
    </div>
  );
}
function Signal() {
  const [paused, pause] = useState(false),
    [rate, set] = useState(1);
  return (
    <div className="signal">
      <small>VitalSense / Synthetic signal</small>
      <svg viewBox="0 0 480 160" aria-hidden>
        <g
          style={{
            animationPlayState: paused ? "paused" : "running",
            animationDuration: 4 / rate + "s",
          }}
        >
          {Array.from({ length: 10 }, (_, i) => (
            <path
              key={i}
              transform={"translate(" + i * 96 + " 0)"}
              d="M0 90H12Q21 68 28 90H36L42 110L48 15L55 138L61 90H68Q79 55 89 90H96"
              stroke="white"
              strokeWidth="2"
              fill="none"
            />
          ))}
        </g>
      </svg>
      <div>
        <button onClick={() => pause(!paused)}>
          {paused ? "Resume" : "Pause"} signal
        </button>
        <button onClick={() => set(rate === 1 ? 2 : 1)}>
          Playback {rate}×
        </button>
      </div>
    </div>
  );
}
export default function Art({ id }: { id: string }) {
  const modal = useRef<HTMLDialogElement>(null);
  const caption = captions[id];
  return (
    <figure
      className={"showpiece " + id}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const el = e.currentTarget,
          b = el.getBoundingClientRect();
        el.style.setProperty(
          "--tilt",
          ((e.clientX - b.left) / b.width - 0.5) * 8 + "deg",
        );
      }}
      onPointerLeave={(e) =>
        e.currentTarget.style.setProperty("--tilt", "0deg")
      }
    >
      {caption ? (
        <>
          <button
            className="capture"
            aria-label={"Enlarge " + caption}
            onClick={() => modal.current?.showModal()}
          >
            <Image
              unoptimized
              src={"/projects/" + id + ".webp"}
              alt={caption}
              width={1440}
              height={900}
            />
            <Expand size={17} />
          </button>
          <dialog
            ref={modal}
            aria-label={caption}
            onClick={() => modal.current?.close()}
          >
            <button aria-label="Close image">
              <X />
            </button>
            <Image
              unoptimized
              loading="lazy"
              src={"/projects/" + id + ".webp"}
              alt={caption}
              width={1440}
              height={900}
            />
          </dialog>
        </>
      ) : id === "vitalsense" ? (
        <Signal />
      ) : (
        <Manifest />
      )}
    </figure>
  );
}
