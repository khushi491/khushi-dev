"use client";
import { useState, useEffect } from "react";
import Flow from "./Flow";
import { scenarios, execute, stages } from "../lib/lab";
import { ArrowRight, Check } from "lucide-react";
export default function Lab({ initial = 0 }: { initial?: number }) {
  const [index, pick] = useState(initial),
    [step, set] = useState(0),
    [inspect, view] = useState(0),
    [denied, deny] = useState(false);
  const s = scenarios[index];
  const allowed = [
    "draft_exception",
    "preview_transfer",
    "filter_catalog",
    "draft_memo",
  ].includes(s.tool);
  const running = step > 0 && step < 7 && step !== 5 && !denied;
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => {
      if (step === 4 && !allowed) {
        deny(true);
        return;
      }
      set(step + 1);
      view(step + 1);
    }, 720);
    return () => clearTimeout(timer);
  }, [step, running, allowed]);
  function reset(i: number) {
    pick(i);
    set(0);
    view(0);
    deny(false);
  }
  const output = step >= 6 && allowed && !denied ? execute(s) : null;
  const description = [
    s.intent,
    s.reason,
    s.sources,
    s.tool + "()",
    allowed ? s.scope : "Blocked by policy.",
    denied
      ? "Declined. Execution stopped."
      : step > 5
        ? "Approved locally."
        : "Allow this tool to run on synthetic data?",
    JSON.stringify(output),
    s.result,
  ];
  return (
    <div className="console">
      <small>Local simulation · Synthetic data · No external actions</small>
      <div className="switches">
        {scenarios.map((v, i) => (
          <button
            key={v.name}
            aria-pressed={index === i}
            onClick={() => reset(i)}
          >
            {v.name}
          </button>
        ))}
      </div>
      <Flow step={step} running={running} denied={denied} />
      <div className="pipeline" data-running={running}>
        {stages.map((label, i) => (
          <button
            key={label}
            disabled={i > step}
            aria-current={i === step ? "step" : undefined}
            aria-pressed={i === inspect}
            onClick={() => view(i)}
          >
            <b>
              {i < step ? <Check size={14} /> : String(i + 1).padStart(2, "0")}
            </b>
            {label}
          </button>
        ))}
      </div>
      <div className="readout">
        <div>
          <small>Execution log</small>
          <ol>
            {stages.slice(0, step + 1).map((label, i) => (
              <li key={label}>
                <button onClick={() => view(i)}>
                  0{i + 1}　{label}
                </button>
                <span>
                  {i !== step
                    ? "OK"
                    : denied
                      ? "Denied"
                      : step === 5
                        ? "Waiting"
                        : step === 7
                          ? "Done"
                          : running
                            ? "Running"
                            : "Ready"}
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <small>Tool inspector / {stages[inspect]}</small>
          <p aria-live="polite">{description[inspect]}</p>
          <pre>
            {JSON.stringify(
              {
                tool: step >= 3 ? s.tool : null,
                input: step >= 2 ? s.args : s.intent,
                output,
              },
              null,
              2,
            )}
          </pre>
        </div>
      </div>
      <div className="actions">
        <button
          className="pill"
          onClick={() => {
            if (running || denied || step === 7) reset(index);
            else {
              set(step + 1);
              view(step + 1);
            }
          }}
        >
          {denied || step === 7
            ? "Restart"
            : running
              ? "Stop simulation"
              : step === 5
                ? "Approve draft"
                : "Run simulation"}
          <ArrowRight size={16} />
        </button>
        {step === 5 && !denied && (
          <button
            onClick={() => {
              deny(true);
              view(5);
            }}
          >
            Decline
          </button>
        )}
      </div>
    </div>
  );
}
