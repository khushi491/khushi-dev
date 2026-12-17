import { chromium } from "playwright";
import { jobs, projects, links } from "../lib/data.ts";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
await page.setContent(
  `<style>body{font:11pt/1.45 Arial;margin:48px}h1{font:38pt Georgia;margin:0}h2{border-bottom:1px solid;font:20pt Georgia;margin:24px 0 8px}p{margin:4px 0 13px}div{font-size:10pt}</style><h1>Khushi Parmar</h1>AI Agent Engineer & Full-Stack Developer · New York City Metropolitan Area<div>${Object.values(
    links,
  )
    .slice(0, 3)
    .map((x) => x.replace(/mailto:|https:\/\//, ""))
    .join(" · ")}</div><h2>Selected experience</h2>${jobs
    .filter(([, , , body]) => body)
    .slice(1)
    .map(
      ([a, b, c, d]) =>
        "<b>" + a + " · " + b + "</b> &nbsp; " + c + "<p>" + d + "</p>",
    )
    .join("")}<h2>Selected projects</h2>${projects
    .slice(0, 2)
    .map((p) => "<b>" + p.name + "</b><p>" + p.credit + "</p>")
    .join(
      "",
    )}<h2>Engineering tools</h2>TypeScript, React, Next.js, Python, Node.js, PostgreSQL, Docker, Kubernetes, GCP, MCP<h2>Education</h2>Master’s in Computer Science · Monroe University, 2025`,
);
await page.pdf({ path: "public/resume/Khushi-Parmar.pdf", format: "Letter" });
await browser.close();
