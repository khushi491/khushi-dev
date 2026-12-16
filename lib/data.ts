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
  ["Governsai", "", "", ""],
  [
    "Stealth startup",
    "Full Stack Developer",
    "Feb 2024 – Aug 2025",
    "Built React and Node.js marketplace workflows for product listings, wallet connectivity and ownership verification.",
  ],
  [
    "Webforest LLP",
    "Full Stack Developer",
    "Nov 2022 – Dec 2023",
    "Built Node.js and Python services, migrated services to GCP and automated releases using Docker and Kubernetes.",
  ],
  [
    "Wedowebapps LLC",
    "React.js Developer",
    "May 2021 – Nov 2022",
    "Developed reusable TypeScript components, standardized Redux patterns and improved loading with code splitting.",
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
    tech: "AI-assisted search, multilingual text-to-speech",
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
    tech: "Google Gemini, Agent Development Kit, BigQuery",
    challenge:
      "Advisory output needs to be understandable to the official who makes the decision.",
    result: "Team 7 Tokens won Google AI Arena NYC.",
  },
];
