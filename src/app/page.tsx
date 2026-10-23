import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { PageMotion } from "@/components/Motion";
import { ReefField } from "@/components/ReefField";
import { ReefType } from "@/components/ReefType";
import { Rise } from "@/components/Type";
import { Glyph } from "@/components/Logo";
import { Chevron } from "@/components/Chevron";
import { Faq } from "@/components/Faq";
import { WebsiteWidget } from "@/components/widgets/WebsiteWidget";
import { AppWidget } from "@/components/widgets/AppWidget";
import { InvoiceWidget } from "@/components/widgets/InvoiceWidget";
import { SecurityWidget } from "@/components/widgets/SecurityWidget";
import w from "@/components/widgets/widgets.module.css";
import { CtaBand } from "@/components/CtaBand";
import { commitments, services, steps, team } from "@/lib/site";
import { homeGraph, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import s from "./page.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Team BlackReef | Web, app and software development in Mauritius",
  description:
    "Team BlackReef is a software studio in Mauritius. We design and build websites, mobile apps and custom software, with a fixed price agreed before work begins.",
  path: "/",
});

export default function Home() {
  return (
    <>
      <JsonLd data={homeGraph} />
      <PageMotion />
      <Hero />
      <Problems />
      <HandScene />
      <Services />
      <Marquee />
      <Process />
      <Origin />
      <Commitments />
      <Faq />
      <CtaBand />
    </>
  );
}

const HANDOFF_MS = 3400;

function Hero() {
  return (
    <section className={`${s.hero} on-dark`} data-tone="dark" data-hero aria-labelledby="hero-title">
      <div className={s.bloom} data-hero-layer="0.22" aria-hidden="true" />
      {/* Grains of light assemble the glyph, then dissolve into the same glyph set in type. */}
      <ReefType className={`${s.field} ${s.type}`} layer="0.12" fitAbove="[data-hero-copy]" />
      <ReefField className={s.field} layer="0.12" fitAbove="[data-hero-copy]" handoffAt={HANDOFF_MS} />
      <div className={`container ${s.heroCopy}`} data-hero-copy>
        <h1 id="hero-title" className={`display glitch ${s.heroTitle}`}>
          <span className={s.line}>
            <span>Software,</span>
          </span>{" "}
          <span className={s.line}>
            <span>built properly.</span>
          </span>
        </h1>
        <p className={`lede ${s.heroLede}`}>
          Team BlackReef is a software studio in Mauritius. We design and build websites, mobile apps
          and custom software for businesses that want it done right the first time.
        </p>
        <div className={s.heroActions}>
          <Link href="/contact" className="btn btn-solid">
            Start a project
          </Link>
          <Link href="/services" className="btn btn-outline">
            See what we do
          </Link>
        </div>
      </div>
    </section>
  );
}

// What people tell us, in their words, and what we would build for it.
const problems = [
  { said: "We take bookings over WhatsApp and lose half of them.", fix: "Online booking with reminders", service: "websites" },
  { said: "Our website looks like it was built in 2012.", fix: "A fast new site you can edit yourself", service: "websites" },
  { said: "Customers keep calling to ask where their order is.", fix: "An app with live order tracking", service: "apps" },
  { said: "The whole business runs on one shared spreadsheet.", fix: "A proper tool, with roles and an audit trail", service: "software" },
  { said: "People start signing up, then give up halfway.", fix: "A redesigned flow, tested with real users", service: "design" },
  { said: "If our server died tonight, we would lose everything.", fix: "Tested backups, a firewall and monitoring", service: "security" },
  { said: "Nobody has touched our app since it launched.", fix: "Updates, fixes and a monthly block of hours", service: "care" },
] as const;

function Problems() {
  return (
    <section className={`section on-dark ${s.problems}`} data-tone="dark" aria-labelledby="problems-title">
      <div className="container">
        <header className={s.problemsHead}>
          <Rise className="display" id="problems-title">
            Sound familiar?
          </Rise>
          <p className="lede" data-reveal>
            Most projects start with a sentence like one of these. Here is what we would build for each.
          </p>
        </header>
        <ul className={s.problemList} data-reveal="stagger">
          {problems.map((p) => (
            <li key={p.said}>
              <Link href={`/services#${p.service}`} className={s.problem}>
                <q className={s.said}>{p.said}</q>
                <span className={s.fix}>
                  <Chevron />
                  {p.fix}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function HandScene() {
  return (
    <section className={`${s.hand} on-dark`} data-tone="dark" aria-labelledby="hand-title">
      <div className={`container ${s.handStage}`}>
        <h2 id="hand-title" className={`headline ${s.handTitle}`} data-reveal>
          Made for the hand.
        </h2>
        <div className={s.handAside} data-reveal>
          <p className="lede">
            Most of your customers will meet you on a phone. We design for that first: thumbs, small
            screens and patchy signal, then scale up to the desktop.
          </p>
          <Link href="/services#apps" className="text-link">
            Mobile apps <Chevron />
          </Link>
        </div>
        <AppDemo />
      </div>
    </section>
  );
}

/** A light phone that cycles through three screens. Pure CSS: it pauses on hover or focus, and with reduced motion shows the first. */
function AppDemo() {
  return (
    <div
      className={`${w.widget} ${s.demo}`}
      role="img"
      aria-label="Preview of a restaurant booking app, then order tracking, then an invoice dashboard"
      tabIndex={0}
    >
      <span className={w.island} aria-hidden="true" />
      <div className={s.demoScreen} aria-hidden="true">
        <div className={`${s.screen} ${s.screenBook}`}>
          <p className={w.kicker}>Corail Kitchen</p>
          <p className={s.demoTitle}>Book a table</p>
          <ul className={s.demoChips}>
            <li>Fri 14</li>
            <li data-on>Sat 15</li>
            <li>Sun 16</li>
          </ul>
          <ul className={s.demoSlots}>
            {["18:30", "19:00", "19:30", "20:00", "20:30", "21:00"].map((t) => (
              <li key={t} data-on={t === "19:30" || undefined}>
                {t}
              </li>
            ))}
          </ul>
          <p className={w.kicker}>2 guests · lagoon terrace</p>
          <span className={s.demoBtn}>Book a table</span>
        </div>

        <div className={`${s.screen} ${s.screenTrack}`}>
          <p className={w.kicker}>Order 1042</p>
          <p className={s.demoTitle}>On its way</p>
          <div className={w.progress}>
            <span style={{ transform: "scaleX(0.75)" }} />
          </div>
          <ul className={s.demoSteps}>
            <li data-state="done">Confirmed</li>
            <li data-state="done">Prepared</li>
            <li data-state="now">Out for delivery</li>
            <li>Delivered</li>
          </ul>
        </div>

        <div className={`${s.screen} ${s.screenInvoices}`}>
          <p className={w.kicker}>Invoices · this month</p>
          <p className={s.demoTitle}>Rs 69,500 paid</p>
          <div className={s.demoBars}>
            {[100, 26, 15, 44, 20].map((h, i) => (
              <span key={i} data-open={i === 1 || i === 2 || i === 4 || undefined} style={{ "--h": `${h}%` } as React.CSSProperties} />
            ))}
          </div>
          <ul className={s.demoRows}>
            <li>
              <span>Lagoon Supplies</span>
              <em>Paid</em>
            </li>
            <li>
              <span>Port Louis Print</span>
              <em data-open>Due</em>
            </li>
            <li>
              <span>Moka Logistics</span>
              <em data-open>Overdue</em>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function Services() {
  const [web, apps, software, design, security, care] = services;
  return (
    <section className="section on-mist" data-tone="light" aria-labelledby="services-title">
      <div className="container">
        <header className={s.sectionHead}>
          <Rise className="display" id="services-title">
            What we do.
          </Rise>
          <p className="lede" data-reveal>
            Tell us the problem. We will tell you what it takes to solve it, and what it costs,
            before any work begins.
          </p>
        </header>

        <div className={s.bento} data-reveal="stagger">
          <article className={`${s.tile} ${s.tileWeb}`} data-spotlight>
            <TileText service={web} />
            <div className={s.mock}>
              <WebsiteWidget />
            </div>
          </article>

          <article className={`${s.tile} ${s.tileApps}`} data-spotlight>
            <TileText service={apps} />
            <div className={s.mock}>
              <AppWidget />
            </div>
          </article>

          <article className={`${s.tile} ${s.tileSoftware}`} data-spotlight>
            <TileText service={software} />
            <div className={s.mock}>
              <InvoiceWidget />
            </div>
          </article>

          <article className={`${s.tile} ${s.tileDesign}`} data-spotlight>
            <TileText service={design} />
            <div className={s.select} aria-hidden="true">
              <span className={s.selectBox}>
                Aa
                <i />
                <i />
                <i />
                <i />
              </span>
              <span className={s.cursor} />
            </div>
          </article>

          <article className={`${s.tile} ${s.tileSecurity}`} data-spotlight>
            <TileText service={security} />
            <div className={s.mock}>
              <SecurityWidget />
            </div>
          </article>

          <article className={`${s.tile} ${s.tileCare}`} data-spotlight>
            <TileText service={care} />
            <div className={s.pulse} aria-hidden="true">
              {Array.from({ length: 30 }, (_, i) => (
                <span key={i} style={{ "--i": i } as React.CSSProperties} />
              ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

function TileText({ service }: { service: (typeof services)[number] }) {
  return (
    <div className={s.tileText}>
      <h3 className="title">{service.name}</h3>
      <p>{service.summary}</p>
      <Link href={`/services#${service.id}`} className="text-link">
        Learn more<span className="sr-only"> about {service.name.toLowerCase()}</span> <Chevron />
      </Link>
    </div>
  );
}

function Marquee() {
  const words = services.map((sv) => sv.name);
  const row = [...words, ...words, ...words];
  return (
    <section className={s.marquee} data-tone="light" aria-hidden="true">
      {[0, 1].map((r) => (
        <div key={r} className={s.marqueeRow} data-marquee>
          {(r ? [...row].reverse() : row).map((w, i) => (
            <span key={i} className={s.marqueeItem}>
              {w}
              <Glyph className={s.marqueeGlyph} />
            </span>
          ))}
        </div>
      ))}
    </section>
  );
}

function Process() {
  return (
    <section id="process" className="section" data-tone="light" aria-labelledby="process-title">
      <div className="container">
        <header className={s.sectionHead}>
          <Rise className="display" id="process-title">
            How a project runs.
          </Rise>
          <p className="lede" data-reveal>
            Five stages, the same every time. You always know what is happening, what comes next,
            and what it costs.
          </p>
        </header>

        <ol className={s.process} data-process>
          <span className={s.processTrack} aria-hidden="true">
            <span className={s.processFill} data-process-fill />
          </span>
          {steps.map((step, i) => (
            <li key={step.name} className={s.step} data-step>
              <span className={s.stepDot} aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="title">{step.name}</h3>
              <p className="muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Origin() {
  return (
    <section className={`section on-dark ${s.origin}`} data-tone="dark" aria-labelledby="origin-title">
      <div className="container">
        <header className={s.sectionHead}>
          <Rise className="display" id="origin-title">
            We started by winning.
          </Rise>
          <p className="lede" data-reveal>
            Team BlackReef began as a hackathon team at Middlesex University Mauritius. We came second
            at Hack the Campus and won first place at Finnovate Hackathon 2026, then decided to
            keep building, this time for clients. The founders are{" "}
            {team.map((m) => m.name).join(", ").replace(/, ([^,]*)$/, " and $1")}.
          </p>
        </header>
      </div>
      <figure className={s.photo} data-reveal>
        <div className={s.photoFrame} data-parallax-img>
          <Image
            src="/media/group.webp"
            alt="Four Team BlackReef founders working through a printed brief at Finnovate Hackathon, behind their team sign, with other teams working in the hall."
            width={1600}
            height={1224}
            sizes="100vw"
          />
        </div>
      </figure>
      <div className="container">
        <p className={s.caption} data-reveal>
          Finnovate Hackathon 2026 winners.{" "}
          <Link href="/about" className="text-link">
            Meet the team <Chevron />
          </Link>
        </p>
      </div>
    </section>
  );
}

function Commitments() {
  return (
    <section className="section" data-tone="light" aria-labelledby="commit-title">
      <div className="container">
        <header className={s.sectionHead}>
          <Rise className="display" id="commit-title">
            What you can count on.
          </Rise>
        </header>
        <ul className={s.commitments} data-reveal="stagger">
          {commitments.map((c) => (
            <li key={c.title}>
              <h3 className="title">{c.title}</h3>
              <p className="muted">{c.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
