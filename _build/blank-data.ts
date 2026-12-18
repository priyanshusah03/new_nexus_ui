// Export-only replacement for src/demo/data.ts: keeps its types, helpers and UI fixtures
// (stages, category names, AI prompt chips) but none of the fictional sample records.
// Self-contained on purpose: re-exporting the real module would still ship its records in app.js.
// Types are erased at build time, so this import pulls in no data.
export type * from "@/demo/data";
import type {
  Company, Member, Opp, Intro, Rfp, Investor, Resource, Doc, News, Event, Perk, Advisor,
  ServiceArea, Task, Notice, Chat, Stage,
} from "@/demo/data";

const DAY = 86400000;
/** ISO date `n` days from today (negative = past), optional "HH:MM". Same as src/demo/data.ts. */
export const rel = (n: number, time = "09:00") => {
  const d = new Date(Date.now() + n * DAY);
  const [h, m] = time.split(":").map(Number);
  d.setHours(h ?? 9, m ?? 0, 0, 0);
  return d.toISOString();
};

/* UI fixtures kept from src/demo/data.ts (labels, not records). */
export const STAGES: Exclude<Stage, "Closed">[] = ["Discovery", "Shortlisted", "Applied", "In Review", "Won"];
export const KNOWLEDGE_CATEGORIES = [
  "Venture Building", "Go-to-Market", "Fundraising", "Operations", "Legal & Compliance", "Growth & Scale",
];
export const DOC_CATEGORIES = [
  "Agreements", "Shared with TVB", "Company Files", "Pitch Decks", "Financials", "Legal & Compliance",
];
export const AI_SUGGESTIONS = [
  "How do I add a teammate?",
  "How do I change my company details?",
  "What are Direct Opportunities?",
  "Find relevant grants for my company",
  "Prepare for an investor introduction",
];

export const COMPANIES: Company[] = [
  {
    id: "company", name: "Your Company", initials: "YC", access: "Signed",
    sector: "", stage: "", hq: "", website: "", linkedin: "", description: "",
    founded: "", employees: "", hue: 24,
  },
];
export const USER = { name: "Member", email: "", phone: "", linkedin: "", role: "" };
export const TEAM: Record<string, Member[]> = {};
export const DIRECT: Opp[] = [];
export const INDIRECT: Intro[] = [];
export const RFPS: Rfp[] = [];
export const INVESTORS: Investor[] = [];
export const KNOWLEDGE: Resource[] = [];
export const LEARNING_PATHS: { title: string; steps: number; time: string; ids: string[] }[] = [];
export const DOCS: Doc[] = [];
export const NEWS: News[] = [];
export const EVENTS: Event[] = [];
export const PERKS: Perk[] = [];
export const ADVISORS: Advisor[] = [];
export const SERVICES: ServiceArea[] = [];
export const TASKS: Task[] = [];
export const NOTICES: Notice[] = [];
export const CHATS: Chat[] = [];
