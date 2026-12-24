// Everything the site says about TRATA, in one place.
// Source: data/TRATA_Pitch_Deck_Themed.pptx (Nov 2026) and the Stage 1 handover.
// Patent rule (Stage 1 handover, section 8): nothing below may describe the detailed
// design — node wiring, bus layout, fusion method, thresholds or model internals —
// until the provisional application is filed. Keep it at pitch-deck level.

export const FIELDNOTES_URL = "https://fieldnote-eosin-tau.vercel.app";

// Where "Talk to us" (header, footer, Discovery) writes to. Public, chosen by the founders (24 Dec 2026).
export const CONTACT_EMAIL = "contact@thetrata.com";
export const CONTACT_HREF = `mailto:${CONTACT_EMAIL}`;

// Recognition, as confirmed by the founders (1 Dec 2026). Add the organiser, rank or prize
// only once the founders confirm the wording.
export const recognition: { icon: "incubator" | "award"; tag: string; title: string; detail: string; note?: string }[] = [
  {
    icon: "incubator",
    tag: "Pre-incubated",
    title: "Nirmaan, IIT Madras",
    detail: "September 2026 cohort",
  },
  {
    icon: "award",
    tag: "Winner",
    title: "UpScale 2026",
    detail: "IIT Madras",
  },
];

export const pages = [
  { href: "/how-it-works/", label: "How it works" },
  { href: "/problem/", label: "Problem" },
  { href: "/detect/", label: "Detect" },
  { href: "/respond/", label: "Respond & Care" },
  { href: "/market/", label: "Market" },
  { href: "/roadmap/", label: "Roadmap" },
  { href: "/discovery/", label: "Discovery", header: false },
  { href: "/team/", label: "About" },
] as const;

export const headlineStats = [
  { value: "4,80,583", label: "road accidents reported in India in 2023" },
  { value: "1,72,890", label: "lives lost on Indian roads in 2023" },
  { value: "44.8%", label: "of those deaths were two-wheeler riders" },
];

export const statsSource =
  "MoRTH, Road Accidents in India 2023, as reported by PTI on 28 Aug 2025 (theweek.in; dtnext.in).";

export const gaps = [
  { n: "01", title: "Accident goes unnoticed", body: "On an empty road or at night, nobody sees it happen." },
  { n: "02", title: "Location unclear", body: "The caller knows something happened, but not exactly where." },
  { n: "03", title: "No network", body: "Highways, ghats and rural stretches drop to no signal right where the crash is." },
  { n: "04", title: "Alert not actionable", body: "A message reaches someone, but without what they need to act: where, how serious, who to send." },
  { n: "05", title: "Transport delay", body: "Even once help is called, the nearest ambulance may be far away." },
  { n: "06", title: "No early care", body: "Bystanders hesitate, and the first minutes pass without anyone stepping in." },
  { n: "07", title: "Fragmented handover", body: "Responders, family and the hospital each hold a piece of the story, and nobody holds all of it." },
];

// Figures drawn on the walkthrough itself, one line per step ("" for none), above the
// step's caption. Every figure here was read in the source itself (Dec 2026). Rules: no
// figure without a source that has been read. The TRATA side carries no minutes: the
// project documents give none and say not to promise faster arrival. (The user first had
// these in a side box, then a running timer, then asked for them on the diagram, Dec 2026.)
export const crashInfo: Record<"without" | "with", string[]> = {
  without: ["", "", "", "", "", "20.6% to 55% reach care within the first hour", "Median time to reach a hospital: 3 hours"],
  // "can", not "does": the saving is the design intent and has not been measured
  with: [
    "",
    "",
    "Alert sent within seconds",
    "",
    "Removed: the wait for a passer-by and the call",
    "The cab meets the ambulance part-way: less distance",
    "Together these can cut the time to hospital",
  ],
};

// Everything the site cites, shown on /sources/ only (linked from the footer). The user
// asked (Dec 2026) that source lines not sit on the pages themselves: a business site does
// not print research references beside its figures. Add a figure's source here, not inline.
export type SourceItem = { title: string; by: string; href?: string };
export const sources: { topic: string; note?: string; items: SourceItem[] }[] = [
  {
    topic: "Road accidents in India",
    items: [
      {
        title: "Road Accidents in India 2023",
        by: "Ministry of Road Transport and Highways, as reported by PTI in The Week, 28 Aug 2025",
        href: "https://www.theweek.in/wire-updates/business/2025/08/28/del82-biz-road-accidents-report.html",
      },
      {
        title: "1.72 lakh people died in 4.80 lakh road accidents in 2023",
        by: "PTI in DT Next",
        href: "https://www.dtnext.in/news/national/172-lakh-people-died-in-480-lakh-road-accidents-in-2023-road-ministry-report-844831",
      },
    ],
  },
  {
    topic: "Time to reach care",
    note: "Both are single-hospital studies, not national figures.",
    items: [
      {
        title: "Time to reach health-care facility and hospital exit outcome among road traffic accident victims, Puducherry",
        by: "Antony J. et al., Journal of Education and Health Promotion, 2021. 626 patients: median 3 hours to reach any facility; 55% within the first hour",
        href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8719542/",
      },
      {
        title: "Golden Hour in Road Traffic Accident Victims: Hurdles and Impact on Mortality",
        by: "Gaikwad S.A. et al., Cureus, 2025. 315 patients in Sangli: 20.6% within the first hour",
        href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11896012/",
      },
    ],
  },
  {
    topic: "Market size",
    note: "TAM and SAM are our sums of SIAM categories. SIAM excludes BMW, Mercedes, JLR, Volvo Auto and Daimler. Annual new sales, not installed base.",
    items: [
      {
        title: "Auto industry performance, FY 2025-26",
        by: "Society of Indian Automobile Manufacturers, press release, 14 Apr 2026",
        href: "https://www.siam.in/pressrelease-details.aspx?pid=605",
      },
    ],
  },
  {
    topic: "Other solutions",
    items: [
      // no link: the Zee News and 91mobiles pages no longer open, and 112.gov.in fails its
      // certificate check (checked Dec 2026). Link them again only after opening the page.
      { title: "Raksha SafeDrive", by: "Zee News, Oct 2015" },
      { title: "CrashConnect (CATS)", by: "crashconnect.in", href: "https://crashconnect.in/" },
      {
        title: "OEM SOS (Lexus India)",
        by: "Autocar Professional, 30 Jun 2023",
        href: "https://www.autocarpro.in/news/lexus-india-launches-mobile-app-offering-automatic-collision-notification-115653",
      },
      { title: "Google Pixel crash detection", by: "91mobiles" },
      {
        title: "State VLTD and panic button",
        by: "GKToday, 20 Jul 2022; vahanbazaar.in",
        href: "https://www.gktoday.in/himachal-pradesh-first-to-connect-all-vltd-vehicles-with-erss/",
      },
      { title: "ERSS 112 and the 112 India app", by: "112.gov.in" },
    ],
  },
];

export const stages = [
  {
    n: "01",
    name: "Detect",
    line: "Sensors at the vehicle's pain points flag a serious crash and send the location.",
    status: "Next to build",
    href: "/detect/",
  },
  {
    n: "02",
    name: "Respond in parallel",
    line: "A live location link goes first to the ambulance, the nearest verified cab driver and family. Then help moves in parallel.",
    status: "Core · built with partners",
    href: "/respond/",
  },
  {
    n: "03",
    name: "Care until handover",
    line: "Everyone stays connected until the victim is handed over to a hospital.",
    status: "Future concept",
    href: "/respond/#care",
  },
];

export const sensing = [
  { title: "Pain-point nodes", body: "Small motion sensors at the front, rear and side impact points, where the vehicle actually gets hit." },
  { title: "Existing sensors", body: "Reads what the vehicle already knows through OBD-II / CAN. Optional, never required." },
  { title: "Cars and bikes", body: "Different placement for cars, motorcycles and scooters. Bikes first; cars too." },
];

export const prototypeTests = ["Vibration", "Hard braking", "Potholes", "Weak network", "Power loss"];

export const buildSteps = [
  "V1: simple single box",
  "Collect real-world data",
  "Evaluate distributed sensing",
  "Multi-sensor architecture",
];

export const alertPath = [
  { node: "TRATA box", note: "detects, logs, keeps location" },
  { node: "Paired smartphone", note: "over BLE" },
  { node: "Cellular network", note: "coverage-dependent" },
  { node: "TRATA backend", note: "alert, map, incident state, audit log" },
  { node: "Monitored recipient", note: "dashboard and workflow" },
];

export const afterV1 = [
  "Distributed pain-point nodes",
  "OBD-II / CAN",
  "LoRa / mesh relays",
  "Direct in-box cellular",
  "TRATA Intelligence on real data",
];

export const careFeatures = [
  { t: "Location link, sent first", d: "to the ambulance, the cab driver and a family member, before anyone moves" },
  { t: "Cab to ambulance handover", d: "the cab can reach the victim first and hand over to the ambulance; its link then closes" },
  { t: "Family kept informed", d: "rescue progress and hospital status, on the same link" },
  { t: "Rewards and recognition", d: "Good Samaritan certificates, designed with partners" },
  { t: "Tracking until handover", d: "transparent until a successful hospital handover" },
];

export const market = {
  tam: { value: 2.83, label: "Total addressable market", body: "All new motor vehicles sold in a year: cars, bikes, commercial, three-wheelers." },
  sam: { value: 2.63, label: "Serviceable available market", body: "The part we serve first: bikes and cars. 2.17 crore bikes + 46.43 lakh cars." },
  som: { value: 0.026349, label: "Serviceable obtainable market", body: "Realistic share in 3–5 years, bike-first. To be set after discovery and pilots." },
  source:
    "SIAM press release, 14 Apr 2026 (siam.in). TAM and SAM are our sums of SIAM categories (SIAM excludes BMW, Mercedes, JLR, Volvo Auto, Daimler). Annual new sales, not installed base.",
  twoWheelers: 21705974,
  cars: 4643439,
};

export const competitors = [
  { name: "Raksha SafeDrive", kind: "Dashboard device", does: "Auto crash detection; agents connect the driver to medical, police or breakdown help.", gap: "Needs cellular coverage; availability unverified (2015 report).", ref: "zeenews.india.com, Oct 2015" },
  { name: "CrashConnect (CATS)", kind: "OBD-II device · bikes, cars, fleets", does: "AI crash detection; GPS location to up to 5 contacts via WhatsApp and SMS.", gap: "Alerts personal contacts only.", ref: "crashconnect.in" },
  { name: "OEM SOS (e.g. Lexus India)", kind: "Built into select new cars", does: "Auto call to a 24/7 centre after airbag deployment.", gap: "Select new models; airbag-triggered.", ref: "autocarpro.in, 30 Jun 2023" },
  { name: "Google Pixel crash detection", kind: "Phone feature", does: "Phone sensors detect a crash and call emergency services.", gap: "Needs a supported phone; may miss crashes.", ref: "91mobiles.com" },
  { name: "State VLTD + panic button", kind: "Mandated tracking device", does: "Commercial vehicles linked to ERSS 112; about 9,423 connected in Himachal (Jul 2022).", gap: "Button-based; private cars and bikes not mandated.", ref: "gktoday.in, 20 Jul 2022 · vahanbazaar.in" },
  { name: "ERSS 112 / 112 India app", kind: "National emergency system", does: "SOS forwards location to the state control room.", gap: "A response network, not detection.", ref: "112.gov.in" },
];

export const usp = [
  { t: "Automatic", d: "No one has to press a button or hold a phone." },
  { t: "Sensors at the pain points", d: "Front, rear, sides, plus the vehicle's own sensors." },
  { t: "Help in parallel", d: "One location link, then ambulance and nearest cab move together." },
  { t: "TRATA Intelligence", d: "Accident, severity, impact points, victim state." },
  { t: "Offline-first", d: "Logs after power loss, sends when a route appears." },
];

export const roadmap = [
  { n: 1, name: "Ideation", link: { href: "/how-it-works/", label: "See how it works" }, items: ["Problem and concept defined", "Early architecture planned"], status: "done" },
  { n: 2, name: "Customer discovery", link: { href: "/discovery/", label: "Open discovery" }, items: ["Interviews, Fieldnotes analysis", "Segment, buyer, problem"], status: "now" },
  { n: 3, name: "Prototype", link: { href: "/detect/", label: "See the sensor" }, items: ["Sensors at pain points of bikes and cars", "Bench build, data, tests"], status: "next" },
  { n: 4, name: "MVP", items: ["Box, phone and dashboard", "Parallel response pilot with partners"], status: "next" },
  { n: 5, name: "Pilots and sales", items: ["Pilots with fleets or partners", "Channels, willingness to pay, support"], status: "later" },
  { n: 6, name: "Scale and future", items: ["TRATA Intelligence on real data", "Satellite SOS study", "More vehicles, rural coverage"], status: "later" },
] as const;

export const expansion = [
  { t: "Rural and remote response", d: "Alternative responder networks for low-connectivity areas." },
  { t: "Vehicle security and theft recovery", d: "Real-time location and alerts to track stolen cars and bikes." },
  { t: "Fire and home emergencies", d: "Extended sensing detects fires and triggers alerts." },
  { t: "Accident prevention and data", d: "Drowsiness, over-speed, abnormal driving; hotspot maps." },
  { t: "Other vehicles", d: "Commercial vehicles, buses, trucks, other mobility." },
  { t: "Safer roads", d: "Incident data to support road-safety research." },
];

export const interviewTargets = [
  { range: "12–15", who: "Drivers, riders, households", tally: 15 },
  { range: "5–8", who: "Fleet drivers, operators, safety managers", tally: 8 },
  { range: "3–5", who: "Automotive, emergency and healthcare experts", tally: 5 },
];

export const mustLearn = ["Problem severity", "Current workaround", "Who uses, approves, pays", "Willingness to pay"];

export const openQuestions = [
  "What false-alert rate would a fleet manager, a family member or an ambulance service accept?",
  "Will fleets accept a wired multi-sensor install, or must it work as one box?",
  "Do buyers care more about crash detection or about driving-behaviour scoring?",
  "Would customers accept a cabin camera if it is off by default and never stores video?",
  "Which fields in a crash record do ambulance crews actually use?",
];

export const fieldnotesFeatures = [
  { t: "Dashboard", d: "Overall sentiment, the expert delta and a map of where customers are." },
  { t: "Topics", d: "What people keep coming back to, pulled out of every interview." },
  { t: "Reports", d: "One PDF report per customer group, ready to share with the team." },
  { t: "Two languages", d: "English and Hindi, for interviews, transcripts and the interface." },
];

// How it works, the questions at the end. Every answer repeats something the site already says
// elsewhere; ask the founders before adding a new claim here.
export const faq = [
  { q: "Does the rider have to do anything after a crash?", a: "No. The box detects the crash by itself. No one has to press a button or hold a phone." },
  { q: "What happens where there is no network?", a: "The decision is made on the vehicle, offline. The box keeps its log, even after power loss, and sends the alert when a route appears." },
  { q: "Is it for bikes or cars?", a: "Both, with different sensor placement for each. The prototype is for bikes first; cars follow." },
  { q: "Does TRATA replace 112 or 108?", a: "No. TRATA is not a 112 / 108 integration." },
  { q: "Can I buy it today?", a: "Not yet. We are in customer discovery, and the prototype is the next phase." },
];

// Discovery, the invitation at the end: who we want to hear from (the groups in interviewTargets).
export const takePart = [
  {
    title: "Ride, drive or run a fleet?",
    line: "Tell us what happens today.",
    body: "We are talking to riders, drivers, households and fleet teams before we build.",
    cta: "Take part in an interview",
    subject: "Taking part in a TRATA interview",
  },
  {
    title: "Work in emergency care or vehicles?",
    line: "Tell us what we are missing.",
    body: "We want to hear from automotive, emergency and healthcare experts.",
    cta: "Talk to the team",
    subject: "Talking to the TRATA team",
  },
];
