// One page per service at /services/<id>, written for what people search for.
// Keep claims to what is true of the studio: no prices, clients or figures we
// cannot stand behind. The shared facts (includes, fit) come from site.ts.

import type { services } from "@/lib/site";

type ServiceId = (typeof services)[number]["id"];

export type ServicePage = {
  /** <title>, before " | Team BlackReef". */
  title: string;
  description: string;
  h1: string;
  intro: string[];
  faqs: { q: string; a: string }[];
};

export const servicePages: Record<ServiceId, ServicePage> = {
  websites: {
    title: "Website design and development in Mauritius",
    description:
      "Custom websites for businesses in Mauritius: company sites, online shops and booking, designed for phones, fast to load and easy to edit. Fixed price agreed before work begins.",
    h1: "Website design and development in Mauritius.",
    intro: [
      "We design and build websites for businesses in Mauritius and abroad: company sites, online shops and sites that take bookings. Every site is designed around what your visitors came to do, built to load quickly on a phone, and set up so search engines can understand it.",
      "You get one team from the first call to launch, a written proposal with a fixed price before anything starts, and a site you can update yourself. The code, domain and hosting accounts are yours.",
    ],
    faqs: [
      {
        q: "How much does a website cost in Mauritius?",
        a: "It depends on the number of pages, whether you need online payments or bookings, and how much content we write with you. After a free call we send a written proposal with a fixed price, so you know the full cost before deciding.",
      },
      {
        q: "How long does it take to build a website?",
        a: "A company website usually takes three to six weeks from the signed proposal. Online shops and booking sites take longer, and your proposal gives a date for each stage.",
      },
      {
        q: "Will I be able to edit the website myself?",
        a: "Yes. We set up the pages you change often, like menus, prices, news or products, so you can edit them without touching code, and show you how before launch.",
      },
      {
        q: "Do you use WordPress or a website builder?",
        a: "We choose the tools for the job. We usually build custom on modern, well-supported technology so the site stays fast and secure, with a simple editor for the content you change.",
      },
      {
        q: "Can you redesign my existing website?",
        a: "Yes. We review what you have, keep what works, and move your content and search rankings across carefully so nothing is lost in the switch.",
      },
    ],
  },
  apps: {
    title: "Mobile app development in Mauritius",
    description:
      "iOS and Android app development in Mauritius: ordering, bookings, loyalty and accounts, designed screen by screen and taken through App Store and Google Play review.",
    h1: "Mobile app development in Mauritius.",
    intro: [
      "We design and build iOS and Android apps for businesses whose customers come back often: ordering, bookings, loyalty cards, memberships and communities. One codebase covers both platforms, so you pay for one app, not two.",
      "We design the app with you screen by screen, build it with accounts, payments and notifications where you need them, and take it through App Store and Google Play review so it reaches your customers.",
    ],
    faqs: [
      {
        q: "Do you build for both iPhone and Android?",
        a: "Yes. We build one app that runs on both, which keeps the cost and the time to launch down, and both versions stay in step when you add features.",
      },
      {
        q: "How long does it take to build an app?",
        a: "Most apps take two to four months from the signed proposal, depending on what it needs to do. Your proposal includes a timeline with dates for each stage.",
      },
      {
        q: "Will you publish the app to the App Store and Google Play?",
        a: "Yes. We prepare the store listings and take the app through Apple and Google review. The developer accounts are registered in your name, so the app is yours.",
      },
      {
        q: "Can the app take payments in Mauritius?",
        a: "Yes. We connect the payment provider that suits your business and your customers, and walk you through what each one charges before we build.",
      },
    ],
  },
  software: {
    title: "Custom software development in Mauritius",
    description:
      "Custom software for businesses in Mauritius: dashboards, admin panels, customer portals and integrations that replace spreadsheets and copy-paste, with roles and audit trails.",
    h1: "Custom software development in Mauritius.",
    intro: [
      "If your team copies data between systems or runs the business from a shared spreadsheet, we build the tool that does it for you: admin panels, dashboards, customer and supplier portals, and connections between the software you already pay for.",
      "Everyone sees the data they should and nothing more, every change is recorded, and the tool fits the way your business actually works instead of the other way round.",
    ],
    faqs: [
      {
        q: "What kind of software do you build?",
        a: "Internal tools that replace spreadsheets and manual work: dashboards, admin panels, approval flows, customer and supplier portals, and integrations between the tools you already use.",
      },
      {
        q: "Can you connect the systems we already use?",
        a: "Usually, yes. If a system has a way to exchange data, we can connect it, so information is entered once and shows up everywhere it is needed.",
      },
      {
        q: "Who can see what in the software?",
        a: "You decide. We set up roles so each person sees and changes only what their job needs, and an audit trail records who did what and when.",
      },
      {
        q: "Who owns the software you build?",
        a: "You do. The code and the accounts it runs on are yours, so you are never locked in to us.",
      },
    ],
  },
  design: {
    title: "UI/UX and product design in Mauritius",
    description:
      "Product design in Mauritius: user research, user flows, wireframes, interface design, clickable prototypes and design systems your developers can build from.",
    h1: "UI/UX and product design in Mauritius.",
    intro: [
      "We work out how a product should behave before deciding how it should look. That means talking to the people who will use it, mapping the flows, and testing wireframes before anyone writes code.",
      "You get clickable prototypes you can put in front of customers, and a design system your developers, or ours, can build from without guessing.",
    ],
    faqs: [
      {
        q: "Can you design a product that another team will build?",
        a: "Yes. We hand over prototypes, a design system and notes on how each screen behaves, so your developers can build it as designed.",
      },
      {
        q: "Can you review a product we already have?",
        a: "Yes. A usability review shows where people get stuck in your website or app and what to change first, ranked by how much it matters.",
      },
      {
        q: "What is the difference between UI and UX design?",
        a: "UX is how the product works: the steps, the flow and what happens when. UI is how it looks and feels on screen. We do both, in that order.",
      },
    ],
  },
  security: {
    title: "Cybersecurity services for businesses in Mauritius",
    description:
      "Cybersecurity for clinics, labs, accountants and offices in Mauritius: firewalls, access control, tested backups, monitoring and security reviews, documented for the Data Protection Act 2017.",
    h1: "Cybersecurity for businesses in Mauritius.",
    intro: [
      "If your business runs its own server or holds sensitive records, we lock it down: firewalls, network and server protection, control over who can get in, secure remote access, and backups that are tested so you can recover when something goes wrong.",
      "We write down what we change, which helps you show how you protect personal data under the Mauritius Data Protection Act 2017. We are a small team, not a 24/7 security centre or a certified auditor, and if you need either we will say so and help you find it.",
    ],
    faqs: [
      {
        q: "Can you protect a server that holds patient or client records?",
        a: "Yes. We agree the scope in writing, use only the access we need, and plan changes around your working hours so nothing stops without warning.",
      },
      {
        q: "What would happen if we were hit by ransomware?",
        a: "With tested, separate backups you restore your files instead of paying. We set those backups up, test that they actually restore, and write down the steps so you are not working it out under pressure.",
      },
      {
        q: "Does this help with the Data Protection Act 2017?",
        a: "It helps you show the security measures you have in place, because we document each change. It is not legal advice or a compliance certificate.",
      },
      {
        q: "Do you offer 24/7 monitoring?",
        a: "We set up monitoring and alerts and respond within agreed hours. We are not a round-the-clock security operations centre, and we will tell you if your situation needs one.",
      },
    ],
  },
  care: {
    title: "Website and app maintenance in Mauritius",
    description:
      "Website and app maintenance in Mauritius: hosting, monitoring, backups, security updates, bug fixes with agreed response times, and a monthly block of improvement hours.",
    h1: "Website and app maintenance in Mauritius.",
    intro: [
      "Software needs looking after. We keep your website or app hosted, monitored, patched and backed up, fix what breaks within agreed response times, and keep improving it as your business changes.",
      "Care plans cover what we build, and existing products that need a dependable team. We start with a short review so you know what you are taking on.",
    ],
    faqs: [
      {
        q: "Can you maintain a website or app someone else built?",
        a: "Yes. We review the code and hosting first, tell you what we found, and then quote for the care plan and any fixes you choose.",
      },
      {
        q: "What does a care plan include?",
        a: "Hosting, monitoring and backups, security and dependency updates, bug fixes with agreed response times, and a monthly block of hours for improvements.",
      },
      {
        q: "What happens if the site goes down?",
        a: "Monitoring alerts us, we fix it within the response time in your plan, and we send you a short note on what happened and what we changed so it does not happen again.",
      },
    ],
  },
};
