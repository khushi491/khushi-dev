import { Cube } from "./Dimensions";
const labels = [
  "Intent",
  "Agent",
  "Retrieval",
  "Tool",
  "Policy",
  "Approval",
  "Execute",
  "Result",
];
const coords = [
  [6, 50],
  [20, 50],
  [34, 24],
  [47, 50],
  [59, 50],
  [70, 76],
  [82, 50],
  [94, 50],
];
export default function Flow({
  step,
  running,
  denied,
}: {
  step: number;
  running: boolean;
  denied: boolean;
}) {
  return (
    <div
      aria-hidden
      className={
        "agentFlow " + (denied ? "rejected" : running ? "running" : "held")
      }
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        {coords.slice(1).map(([x, y], i) => {
          const [a, b] = coords[i],
            mid = (x + a) / 2;
          return (
            <path
              key={i}
              className={step === i + 1 ? "processing" : step > i ? "sent" : ""}
              d={`M${a} ${b} C${mid} ${b},${mid} ${y},${x} ${y}`}
              pathLength="100"
            />
          );
        })}
      </svg>
      {coords.map(([x, y], i) => (
        <div
          className={"port " + (i === step ? "now" : i < step ? "visited" : "")}
          key={i}
          style={{ left: x + "%", top: y + "%" }}
        >
          {i === 1 ? <Cube number={4} /> : <i />}
          <span>{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}
