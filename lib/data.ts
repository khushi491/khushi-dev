export const ids = [
  "about",
  "work",
  "architecture",
  "lab",
  "achievements",
  "experience",
];
export const names = [
  "Identity",
  "Selected work",
  "Technical architecture",
  "AI Lab",
  "Achievements",
  "Experience",
];
export const links: Record<string, string> = {
  Email: "mailto:khushieeparmar@gmail.com",
  LinkedIn: "https://linkedin.com/in/khushieeparmar",
  GitHub: "https://github.com/khushi491",
  Résumé: "/resume/Khushi-Parmar.pdf",
};
export const jobs = [
  [
    "Independent software engineer",
    "Founder-led projects",
    "Dec 2025 – Present",
    "I own the system design, database models, APIs, tests and deployment for full-stack products. In ArcPay I separated intent parsing from settlement. In FreightClaw I built exception workflows with operator approval.",
  ],
  ["Governsai", "", "", ""],
  [
    "Stealth startup",
    "Full Stack Developer",
    "Feb 2024 – Aug 2025",
    "I built React and Node.js marketplace workflows for listings and transactions. I integrated wallet connectivity and NFT ownership verification through backend services and REST APIs.",
  ],
  [
    "Webforest LLP",
    "Full Stack Developer",
    "Nov 2022 – Dec 2023",
    "I built Node.js and Python APIs and led the migration of three services to GCP. I set up Docker and Kubernetes delivery pipelines so releases ran the same checks before deployment.",
  ],
  [
    "Wedowebapps LLC",
    "React.js Developer",
    "May 2021 – Nov 2022",
    "I developed a library of over 20 reusable React and TypeScript components. Shared props and Redux patterns kept feature teams aligned. Code splitting let the first screen load without downloading every feature.",
  ],
];
export const skills = {
  Frontend: "React,Next.js,Angular,TypeScript,JavaScript,React Native,HTML,CSS",
  Backend: "Node.js,Express,Python,FastAPI,Flask,Java,Spring Boot",
  Databases: "PostgreSQL,MySQL,MongoDB,Redis,Prisma",
  "AI Engineering":
    "LLM integrations,RAG,MCP,Tool calling,Agent orchestration,Prompt engineering,Human-in-the-loop workflows,Deterministic execution",
  Infrastructure:
    "Docker,Kubernetes,AWS,Azure,GCP,Terraform,CI/CD,GitHub Actions",
};
type Project = {
  slug: string;
  name: string;
  category: string;
  overview: string;
  problem: string;
  flow: string;
  credit?: string;
  tech: string;
  challenge: string;
  result: string;
  demo?: string;
  repo?: string;
};
export const projects: Project[] = [
  {
    slug: "arcpay",
    name: "ArcPay",
    category: "AI-powered programmable payments",
    overview:
      "A payment assistant that translates a sentence into a structured payment request and leaves settlement to deterministic software.",
    problem:
      "Sending money across networks requires knowing the recipient’s address, asset and settlement route.",
    flow: "Natural language → MCP tools → handle resolution → Smart Transfer → programmable wallet",
    credit:
      "I built the language assistant, implemented UPI-style handle resolution and integrated cross-chain USDC settlement with CCTP.",
    tech: "Next.js, Node.js, TypeScript, Prisma, PostgreSQL, Circle Programmable Wallets, CCTP, MCP",
    challenge:
      "A model can parse intent, but routing depends on actual balances. The transfer engine checks the network and asset before choosing a path.",
    result:
      "The assistant supports multi-chain balances, EURC to USDC swaps and USDC transfers. Cross-chain settlement polls for attestation before minting.",
  },
  {
    slug: "freightclaw",
    name: "FreightClaw",
    category: "Agentic logistics automation",
    overview:
      "A local-first control plane for ocean freight that brings shipping exceptions to an operator for review.",
    problem:
      "A small mismatch between an invoice and a bill of lading can change what a freight operator should pay.",
    flow: "Shipping documents → local agents → discrepancy review → operator approval → drayage workflow",
    credit:
      "I built the local agent control plane and wrote workflows for short shipments, customs holds and drayage coordination.",
    tech: "Local agents, sandboxed execution, human approval workflows",
    challenge:
      "A detected discrepancy can justify a review without authorizing a booking. Sandboxed agents prepare the next action for human approval.",
    result:
      "The demonstration identified a $4,850 billing discrepancy and surfaced it for review.",
  },
  {
    slug: "trialfinder",
    name: "TrialFinder",
    category: "Healthcare AI",
    overview:
      "An AI-assisted clinical trial search experience with plain-language summaries and multilingual audio.",
    problem:
      "Research protocols can be difficult for patients to read and compare.",
    flow: "Trial discovery → structured results → plain-language summary → coordinator review",
    tech: "Node.js, Express, ClinicalTrials.gov API, Claude, ElevenLabs",
    credit:
      "I committed the patient search interface, coordinator view and Node.js server to my TrialFinder repository. The team built this prototype at Claude Build Day.",
    challenge:
      "A readable summary still needs to preserve the distinction between a potential match and confirmed eligibility.",
    result:
      "The demo presents patient-focused trial information alongside a coordinator review workflow.",
    demo: "https://trialfinder-ebon.vercel.app",
  },
  {
    slug: "grant-advisor",
    name: "Main Street Relief Grant Advisor",
    category: "Government AI",
    overview:
      "A hackathon prototype by Team 7 Tokens to help city officials assess emergency relief for small businesses.",
    problem:
      "City officials need to make sense of local business information during an emergency.",
    flow: "Business information → BigQuery → Gemini agent → advisory review",
    tech: "Python, FastAPI, Google Gemini, Agent Development Kit, BigQuery, Docker, Cloud Run",
    credit:
      "I integrated the data, proof-of-concept and test branches in the team repository. The workbench connects business graph evidence to a memo for the grant officer.",
    repo: "https://github.com/khushi491/NYC-13",
    demo: "https://main-street-relief-advisor-510970773296.us-central1.run.app/",
    challenge:
      "Advisory output needs to be understandable to the official who makes the decision.",
    result:
      "First place team at the Google Cloud Agents for Impact regional hackathon in New York.",
  },

  {
    slug: "vitalsense",
    name: "VitalSense",
    category: "Real-time health visualization",
    overview:
      "A hackathon prototype that pairs live health signals with a conversational nurse interface.",
    problem:
      "A stream of changing measurements is difficult to follow while asking questions about it.",
    flow: "Signal stream → WebSocket → React state → Live chart → Nurse interface",
    credit:
      "I designed and shipped the React frontend in 48 hours, including the real-time visualizations and conversational interface.",
    tech: "React, WebSockets",
    challenge:
      "Polling is simple but introduces gaps between updates. A persistent connection allows the interface to follow incoming measurements while keeping the conversation visible.",
    result: "VitalSense received a top prize at the Antler Hackathon.",
  },
];
export const events: {
  title: string;
  status: string;
  project: number | null;
  body: string;
  date?: string;
  post?: string;
  photos?: { src: string; alt: string }[];
}[] = [
  {
    title: "Google AI Arena NYC",
    date: "December 8, 2026",
    status: "First place team",
    project: 3,
    body: "Team 7 Tokens · Google Cloud Agents for Impact regional hackathon. The team used a business graph to trace how a closure might affect nearby suppliers.",
  },
  {
    title: "Dell × NVIDIA Hackathon",
    date: "August 22, 2026",
    status: "Participant",
    project: null,
    body: "Local AI on Dell Pro Max with GB10 · New York City",
  },
  {
    title: "Claude Build Day",
    date: "October 8, 2026",
    status: "Participant",
    project: 2,
    body: "Our team built TrialFinder, a multilingual clinical research prototype with a coordinator review step.",
  },
  {
    title: "Antler Hackathon",
    date: "October 25, 2025",
    status: "Top prize",
    project: 4,
    body: "VitalSense brought a streaming health dashboard and a conversational nurse interface together in a 48-hour build.",
  },
];
