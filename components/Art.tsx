"use client";
import { useState } from "react";
export default function Art({ id }: { id: string }) {
  const [point, set] = useState(0);
  return (
    <div
      className={"visual " + id}
      onPointerMove={(e) => {
        const b = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty(
          "--angle",
          ((e.clientX - b.left) / b.width - 0.5) * 14 + "deg",
        );
      }}
    >
      <svg viewBox="0 0 500 300" aria-hidden>
        <defs>
          <linearGradient id={id} x2="1" y2="1">
            <stop stopColor="#888" />
            <stop offset=".3" stopColor="#222" />
            <stop offset=".7" stopColor="#080808" />
            <stop offset="1" stopColor="#555" />
          </linearGradient>
        </defs>
        {id === "arcpay" ? (
          <g transform="rotate(-14 250 150)">
            <rect
              x="104"
              y="60"
              rx="14"
              width="292"
              height="180"
              stroke="#aaa"
              fill={"url(#" + id + ")"}
            />
            <text x="128" y="104" fill="white" fontSize="23">
              ArcPay
            </text>
            <rect x="130" y="132" width="37" height="29" rx="6" fill="#aaa" />
            <text x="130" y="212" fill="#ccc" letterSpacing="5">
              •••• •••• USDC
            </text>
          </g>
        ) : id === "freightclaw" ? (
          <g stroke="#999" fill={"url(#" + id + ")"}>
            <path d="M35 166H470L407 218H78Z" />
            <path d="M84 166V90H134V166M75 90V74H143V90ZM97 74V47H107V74" />
            {Array.from({ length: 24 }, (_, i) => (
              <rect
                key={i}
                x={145 + (i % 8) * 36}
                y={106 + Math.floor(i / 8) * 20}
                width="34"
                height="18"
              />
            ))}
          </g>
        ) : id === "trialfinder" ? (
          <g>
            {[0, 1, 2].map((i) => (
              <g
                key={i}
                transform={
                  "translate(" + (55 + i * 135) + " " + (60 + i * 12) + ")"
                }
              >
                <rect width="115" height="160" fill="#eee" />
                <text x="10" y="27" fontSize="12">
                  {["Protocol", "Criteria", "Matches"][i]}
                </text>
                {Array.from({ length: 7 }, (_, j) => (
                  <path
                    key={j}
                    d={"M10 " + (46 + j * 14) + "h" + (j % 3 === 2 ? 52 : 90)}
                    stroke="#555"
                  />
                ))}
              </g>
            ))}
          </g>
        ) : (
          <g transform="rotate(-26 250 150)">
            {Array.from({ length: 70 }, (_, i) => (
              <rect
                key={i}
                x={(i % 10) * 46 + 20}
                y={Math.floor(i / 10) * 33 + 30}
                width="39"
                height="26"
                fill={i % 3 ? "#333" : "#555"}
              />
            ))}
          </g>
        )}
        <path
          className="route"
          d="M18 225 Q125 40 250 150 T482 75"
          fill="none"
          stroke="white"
          strokeDasharray="4 6"
        />
      </svg>
      {id === "freightclaw" && (
        <>
          {["Invoice check", "Cargo review", "Drayage approval"].map((x, i) => (
            <button
              key={x}
              aria-label={x}
              aria-pressed={point === i}
              style={{ left: 34 + i * 20 + "%" }}
              onClick={() => set(i)}
            />
          ))}
          <small>
            {["Invoice check", "Cargo review", "Drayage approval"][point]}
          </small>
        </>
      )}
    </div>
  );
}
