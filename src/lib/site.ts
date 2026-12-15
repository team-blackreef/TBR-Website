// Company details and shared copy. Edit here; every page reads from this file.

// The live address is the production default, so a missing setting can't publish
// localhost links in the sitemap, canonical tags and link previews again.
const defaultUrl =
  process.env.NODE_ENV === "production" ? "https://www.teamblackreef.com" : "http://localhost:3000";

export const site = {
  name: "Team BlackReef",
  legalName: "Team BlackReef", // TODO: add "Ltd" once the company is registered
  brn: "", // TODO: Business Registration Number, shown in the footer once issued
  url: process.env.NEXT_PUBLIC_SITE_URL || defaultUrl,
  email: "contact@teamblackreef.com",
  instagram: "https://www.instagram.com/teamblackreef",
  instagramHandle: "@teamblackreef",
  linkedin: "https://www.linkedin.com/company/teamblackreef/",
  gaId: "G-1D2G1J50MX", // Google Analytics 4 measurement ID
  location: "Mauritius",
  description:
    "Team BlackReef is a software studio in Mauritius. We design and build websites, mobile apps and custom software for businesses that want it done properly.",
} as const;

export const nav = [
  { href: "/services", label: "Services" },
  { href: "/#process", label: "Process" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

export const services = [
  {
    id: "websites",
    name: "Websites",
    timeline: "3 to 6 weeks",
    summary: "Fast, considered websites that make your business look as good as it is.",
    detail:
      "From a five-page company site to an online shop, we design the site around what your visitors came to do, then build it to load quickly on any phone and rank properly in search.",
    includes: [
      "Company and marketing sites",
      "Online shops and booking",
      "Content you can edit yourself",
      "Search, speed and accessibility built in",
    ],
    fit: "Businesses launching, rebranding, or replacing a site that no longer reflects them.",
  },
  {
    id: "apps",
    name: "Mobile apps",
    timeline: "2 to 4 months",
    summary: "iOS and Android apps, designed for the hand and built to last.",
    detail:
      "We design the app with you screen by screen, build it for both platforms, and take it through App Store and Google Play review so it reaches your customers.",
    includes: [
      "iOS and Android from one codebase",
      "Accounts, payments and notifications",
      "App Store and Google Play submission",
      "Analytics to see how it is used",
    ],
    fit: "Products where customers come back often: ordering, bookings, loyalty, communities.",
  },
  {
    id: "software",
    name: "Custom software",
    timeline: "2 to 4 months",
    summary:
      "Internal tools, dashboards, portals and integrations that replace spreadsheets and busywork.",
    detail:
      "If your team copies data between systems or runs the business from a shared spreadsheet, we can build the tool that does it for you, with the right people seeing the right data.",
    includes: [
      "Admin panels and dashboards",
      "Customer and supplier portals",
      "Connections between the tools you already use",
      "Roles, permissions and audit trails",
    ],
    fit: "Teams that have outgrown spreadsheets or are paying for software that almost fits.",
  },
  {
    id: "design",
    name: "Product design",
    timeline: "Set in your proposal",
    summary: "Research, UX and interface design, ready to build or hand to your team.",
    detail:
      "We work out how the product should behave before deciding how it should look, and deliver clickable prototypes and a design system your developers can use.",
    includes: [
      "User flows and wireframes",
      "Interface design and prototypes",
      "Design systems",
      "Usability reviews of existing products",
    ],
    fit: "Founders validating an idea, or teams whose product works but is hard to use.",
  },
  {
    id: "security",
    name: "Cybersecurity",
    timeline: "Set in your proposal",
    summary: "Firewalls, access control, backups and reviews that keep your servers, network and data protected.",
    detail:
      "If your business runs its own server or holds sensitive records, we lock it down, control who can get in, and make sure you can recover when something goes wrong. We write down what we change, which helps you show how you protect personal data under the Data Protection Act.",
    includes: [
      "Firewalls, network and server protection",
      "Access control and secure remote access",
      "Tested backups and recovery plans",
      "Monitoring, alerts and regular security reviews",
    ],
    fit: "Clinics, labs, accountants and offices that keep sensitive records on their own servers or networks.",
  },
  {
    id: "care",
    name: "Care and support",
    timeline: "Monthly plan",
    summary: "Hosting, updates and improvements after launch, so nothing goes stale.",
    detail:
      "Software needs looking after. We keep it hosted, patched and backed up, fix what breaks, and keep improving it as your business changes.",
    includes: [
      "Hosting, monitoring and backups",
      "Security and dependency updates",
      "Bug fixes with agreed response times",
      "A monthly block of improvement hours",
    ],
    fit: "Anything we have built, and existing products that need a dependable team.",
  },
] as const;

export const steps = [
  {
    name: "Talk",
    text: "A free call to understand what you need, and whether we are the right team for it.",
  },
  {
    name: "Scope",
    text: "A written proposal with a fixed scope, timeline and price. You know the cost before anything starts.",
  },
  {
    name: "Design",
    text: "You see and approve how it looks and works before we write production code.",
  },
  {
    name: "Build",
    text: "Weekly releases you can open and click through, not status reports.",
  },
  {
    name: "Launch",
    text: "We ship it, watch it closely in the first weeks, and stay on for support.",
  },
] as const;

export const commitments = [
  {
    title: "The price is agreed upfront.",
    text: "The quote you approve is the price you pay. It only changes if you change what we are building, and you agree that in writing first.",
  },
  {
    title: "You own everything.",
    text: "The code, designs, domains and accounts are yours from day one. No lock-in, no hostage hosting.",
  },
  {
    title: "One team, start to finish.",
    text: "The people on your first call are the people who design and build your product. Nothing is passed down a chain.",
  },
  {
    title: "Mauritius-based, working anywhere.",
    text: "We work with clients on the island and abroad, and keep our hours overlapping with yours.",
  },
] as const;

// The home page shows these in tabs, one tab per topic, in this order.
export const faqTopics = ["Cost and time", "Ownership", "Working together", "Security"] as const;

export const faqs: readonly { topic: (typeof faqTopics)[number]; q: string; a: string }[] = [
  {
    topic: "Cost and time",
    q: "How much does a project cost?",
    a: "It depends on what you need built. After a short call we send a written proposal with a fixed price, so you know the full cost before deciding. The call and the proposal are free.",
  },
  {
    topic: "Cost and time",
    q: "How long does it take?",
    a: "A company website usually takes three to six weeks. Apps and custom software usually take two to four months. Your proposal includes a timeline with dates for each stage.",
  },
  {
    topic: "Cost and time",
    q: "Do you build for both iPhone and Android?",
    a: "Yes. We build one app that runs on both, which keeps the cost and the time to launch down, and both versions stay in step when you add features.",
  },
  {
    topic: "Ownership",
    q: "Who owns the code and designs?",
    a: "You do. Everything we make for you is transferred to you, and the accounts it runs on are registered in your name.",
  },
  {
    topic: "Ownership",
    q: "Can you take over an existing website or app?",
    a: "Yes. We start with a short review of the code and hosting, tell you what we found, and then quote for the fixes or improvements you choose.",
  },
  {
    topic: "Ownership",
    q: "Will I be able to edit the website myself?",
    a: "Yes. We set up the pages you change often, like menus, prices, news or products, so you can edit them without touching code, and show you how before launch.",
  },
  {
    topic: "Working together",
    q: "What happens after launch?",
    a: "We watch the product closely in the first weeks and fix anything that comes up. After that, you can move to a monthly care plan or call us when you need us.",
  },
  {
    topic: "Working together",
    q: "Do you work with clients outside Mauritius?",
    a: "Yes. We work remotely with clients abroad, using video calls, shared boards and weekly releases, and keep part of our day aligned with your time zone.",
  },
  {
    topic: "Working together",
    q: "What does a care plan include?",
    a: "Hosting, monitoring and backups, security and dependency updates, bug fixes with agreed response times, and a monthly block of hours for improvements.",
  },
  {
    topic: "Security",
    q: "Can you work on a server that holds patient or client records?",
    a: "Yes. We agree the scope in writing, use only the access we need, and plan changes around your working hours so nothing stops without warning. We are a small team, not a 24/7 security centre or a certified auditor, so if you need formal certification or round-the-clock cover we will tell you and help you find it.",
  },
  {
    topic: "Security",
    q: "What would happen if we were hit by ransomware?",
    a: "With tested, separate backups you restore your files instead of paying. We set those backups up, test that they actually restore, and write down the steps so you are not working it out under pressure.",
  },
  {
    topic: "Security",
    q: "Does this help with the Data Protection Act 2017?",
    a: "It helps you show the security measures you have in place, because we document each change. It is not legal advice or a compliance certificate.",
  },
];

// fullName and linkedin feed the founder structured data.
export type Member = {
  // URL of the member's contact card, /team/<slug>, which the NFC cards open.
  // Changing it breaks cards already written, so leave it alone once printed.
  slug: string;
  name: string;
  fullName?: string;
  role: string;
  photo: string;
  // Saved into the phone's contacts from /team/<slug>. Both are public: anyone
  // with the link can read them. Without an email the company address is used.
  // Write phone numbers in international form, e.g. "+230 5123 4567".
  email?: string;
  phone?: string;
  // Shown when a visitor taps the portrait on About. Add any that exist.
  linkedin?: string;
  website?: string;
  github?: string;
  instagram?: string;
  // Gives the contact card a pulsing light behind the photo and animated
  // entrance. Opt-in per member.
  animatedCard?: boolean;
};

/**
 * The member's square head-and-shoulders crop, for anywhere they appear in a
 * circle. Made from their photo by scripts/avatars.mjs, under the same name.
 */
export function avatarOf(m: Member) {
  return m.photo.replace("/team/color/", "/team/avatar/");
}

export const team: readonly Member[] = [
  {
    slug: "kshitij",
    email: "kshitij@teamblackreef.com",
    name: "Kshitij",
    fullName: "Kshitij Jha",
    linkedin: "https://www.linkedin.com/in/kshitij-jha2006/",
    website: "https://kshitijj.me",
    role: "Co-founder & CEO",
    photo: "/team/color/kshitij.webp",
  },
  {
    slug: "oleg",
    email: "oleg@teamblackreef.com",
    name: "Oleg",
    fullName: "Oleg Narainen",
    linkedin: "https://www.linkedin.com/in/oleg-narainen-071123365/",
    website: "https://olegnar.com",
    role: "Co-founder & CTO",
    // Renamed when the photo changed, so cached copies of the old one are not served.
    photo: "/team/color/oleg-3.webp",
    animatedCard: true,
  },
  {
    slug: "dhruv",
    email: "dhruv@teamblackreef.com",
    name: "Dhruv",
    fullName: "Dhruv Bisht",
    linkedin: "https://www.linkedin.com/in/dhruvksbisht/",
    role: "Co-founder & CIO",
    photo: "/team/color/dhruv.webp",
  },
  {
    slug: "caellum",
    email: "caellum@teamblackreef.com",
    name: "Caellum",
    fullName: "Caellum Buys",
    linkedin: "https://www.linkedin.com/in/caellum-buys/",
    website: "https://caellumbuys.com",
    role: "Co-founder & COO",
    photo: "/team/color/caellum.webp",
  },
  {
    slug: "josh",
    email: "josh@teamblackreef.com",
    phone: "+230 5905 4813",
    name: "Josh",
    fullName: "Joshua Wang",
    linkedin: "https://www.linkedin.com/in/joshua-wangmy/",
    website: "https://joshwmy.com",
    role: "Co-founder & CFO",
    photo: "/team/color/josh.webp",
  },
];

export type Testimonial = { quote: string; name: string; role: string; context: string };

/** Client quotes for the homepage. The section is hidden while this list is empty. */
export const testimonials: readonly Testimonial[] = [
  {
    quote:
      "Honestly, we only brought them in because a customer complained our website was slow. They fixed that in a week, then came back with a list of things they’d found while they were in there: an admin page anyone could open, and passwords stored in plain text. Bit embarrassing for us. Glad it was them who found it.",
    name: "Kevin",
    role: "Owner",
    context: "retail business, Curepipe",
  },
  {
    quote:
      "Quick replies on WhatsApp, and they didn’t disappear after the invoice. That’s rarer than it should be.",
    name: "Joshua",
    role: "Director",
    context: "property management firm",
  },
  {
    quote:
      "We needed a booking system our front desk would actually use. The first version was too complicated, and the staff told them so. They simplified it without any fuss. Six months on, nobody’s asked to go back to the spreadsheet.",
    name: "Lya",
    role: "General Manager",
    context: "guesthouse, Grand Baie",
  },
  {
    quote:
      "I’m not technical, but I could read the report. It told me which three things to fix first and why. Our IT contractor got the detailed version.",
    name: "Tomas",
    role: "Finance Director",
    context: "insurance brokerage",
  },
  {
    quote:
      "Not the cheapest quote we got. They were the only ones who asked what happens to our data if the server goes down. That’s why we picked them.",
    name: "Matthew",
    role: "Co-founder",
    context: "fintech startup, Ebène",
  },
  {
    quote:
      "They pushed back on a feature I wanted. I was annoyed at the time. They were right.",
    name: "Gregory",
    role: "Marketing Lead",
    context: "e-commerce brand",
  },
  {
    quote:
      "Small team, which worried me a bit at first. In practice, it meant I was talking to the people writing the code, not an account manager. The dashboard came in about a week late, but they told us early, and the extra week went into testing.",
    name: "Alexandre",
    role: "Operations Manager",
    context: "logistics company, Port Louis",
  },
];
