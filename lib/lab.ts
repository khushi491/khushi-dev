export const stages = [
  "User intent",
  "Reasoning summary",
  "Retrieval",
  "Tool selection",
  "Permission check",
  "Human approval",
  "Execution",
  "Result",
];
export const scenarios = [
  {
    name: "Freight invoice",
    slug: "freightclaw",
    intent: "Flag a difference on invoice A17.",
    reason:
      "Compare the charge with the bill of lading before opening an exception.",
    sources: "Invoice A17 · $1,250 / Bill of lading · $1,100",
    tool: "draft_exception",
    args: { invoice: "A17", billedCents: 125000, agreedCents: 110000 },
    scope: "Draft only. No booking or carrier contact.",
    result:
      "Review A17 created in this simulation. The $150 discrepancy is ready for review.",
  },
  {
    name: "Payment",
    slug: "arcpay",
    intent: "Send 5 USDC to coffee@arcpay.",
    reason:
      "Resolve the handle and check available funds before choosing a settlement route.",
    sources: "Demo directory · coffee@arcpay / Test balance · 12 USDC",
    tool: "preview_transfer",
    args: { recipient: "coffee@arcpay", amount: 5, balance: 12 },
    scope: "Preview only. Wallet signing is unavailable.",
    result: "The simulated balance would be 7 USDC. No transfer was signed.",
  },
  {
    name: "Trial discovery",
    slug: "trialfinder",
    intent: "Find a recruiting study in New York with Spanish information.",
    reason:
      "Match public study fields and leave eligibility to a clinical coordinator.",
    sources: "Sample catalog · T01 recruiting, Spanish / T02 closed, English",
    tool: "filter_catalog",
    args: { city: "NYC", language: "es", status: "recruiting" },
    scope: "Read sample records only. No patient data or enrollment.",
    result: "T01 matches the search filters. Eligibility is undetermined.",
  },
  {
    name: "Grant assessment",
    slug: "grant-advisor",
    intent: "Check whether the relief request fits the remaining budget.",
    reason:
      "Separate the arithmetic from the funding decision. An official reviews the memo.",
    sources:
      "Synthetic queue · Shop B / $12,000 requested / $20,000 unallocated",
    tool: "draft_memo",
    args: { request: 12000, available: 20000 },
    scope: "Advisory memo only. No award authority.",
    result:
      "The request fits the sample budget with $8,000 remaining. No grant was issued.",
  },
] as const;
export function execute(s: (typeof scenarios)[number]) {
  switch (s.tool) {
    case "draft_exception":
      return { differenceCents: s.args.billedCents - s.args.agreedCents };
    case "preview_transfer":
      return { remainingUSDC: s.args.balance - s.args.amount };
    case "draft_memo":
      return { remainingUSD: s.args.available - s.args.request };
    case "filter_catalog":
      return {
        matches: [
          { id: "T01", city: "NYC", status: "recruiting", language: "es" },
          { id: "T02", city: "NYC", status: "closed", language: "en" },
        ]
          .filter(
            (row) =>
              row.status === s.args.status &&
              row.language === s.args.language &&
              row.city === s.args.city,
          )
          .map((r) => r.id),
      };
  }
}
