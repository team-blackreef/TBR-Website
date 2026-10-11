import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { PageMotion } from "@/components/Motion";
import { ReefField } from "@/components/ReefField";
import { ReefFilm } from "@/components/ReefFilm";
import { Rise, ScrubWords } from "@/components/Type";
import { Glyph } from "@/components/Logo";
import { Chevron } from "@/components/Chevron";
import { Faq } from "@/components/Faq";
import { CtaBand } from "@/components/CtaBand";
import { commitments, services, steps } from "@/lib/site";
import { homeGraph, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import s from "./page.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Black Reef | Web, app and software development in Mauritius",
  description:
    "Black Reef is a software studio in Mauritius. We design and build websites, mobile apps and custom software, with a fixed price agreed before work begins.",
  path: "/",
});

export default function Home() {
  return (
    <>
      <JsonLd data={homeGraph} />
      <PageMotion />
      <Hero />
      <Manifesto />
      <FilmScene />
      <Services />
      <Marquee />
      <Process />
      <Champions />
      <Commitments />
      <Faq />
      <CtaBand />
    </>
  );
}

function Hero() {
  return (
    <section className={`${s.hero} on-dark`} data-tone="dark" data-hero aria-labelledby="hero-title">
      <ReefField className={s.field} fitAbove="[data-hero-copy]" />
      <div className={`container ${s.heroCopy}`} data-hero-copy>
        <h1 id="hero-title" className={`display ${s.heroTitle}`}>
          <span className={s.line}>
            <span>Software,</span>
          </span>{" "}
          <span className={s.line}>
            <span>built properly.</span>
          </span>
        </h1>
        <p className={`lede ${s.heroLede}`}>
          Black Reef is a software studio in Mauritius. We design and build websites, mobile apps
          and custom software for businesses that want it done right the first time.
        </p>
        <div className={s.heroActions}>
          <Link href="/contact" className="btn btn-solid">
            Start a project
          </Link>
          <Link href="/services" className="btn btn-outline">
            See what we build
          </Link>
        </div>
      </div>
    </section>
  );
}

function Manifesto() {
  return (
    <section className={`${s.manifesto} on-dark`} data-tone="dark" aria-label="Why we are called Black Reef">
      <div className={s.manifestoPin} data-pin>
        <div className="container">
          <ScrubWords className={s.manifestoText}>
            A reef isn&apos;t one thing. It&apos;s thousands of small things, each placed with care, until the whole is something no one can ignore. That&apos;s how we build software.
          </ScrubWords>
        </div>
      </div>
    </section>
  );
}

function FilmScene() {
  return (
    <section className={`${s.film} on-dark`} data-tone="dark" data-film aria-labelledby="film-title">
      <div className={`container ${s.filmStage}`} data-pin>
        <div className={s.filmCopy} data-film-copy>
          <h2 id="film-title" className="headline">
            Made for the hand.
          </h2>
        </div>
        <div className={s.device} data-film-device>
          <ReefFilm />
          <span className={s.bezel} data-film-frame aria-hidden="true" />
        </div>
        <div className={`${s.filmCopy} ${s.filmAside}`} data-film-copy>
          <p className="lede">
            Most of your customers will meet you on a phone. We design for that first: thumbs, small
            screens and patchy signal, then scale up to the desktop.
          </p>
          <Link href="/services#apps" className="text-link">
            Mobile apps <Chevron />
          </Link>
        </div>
      </div>
    </section>
  );
}

function Services() {
  const [web, apps, software, design, care] = services;
  return (
    <section className="section on-mist" data-tone="light" aria-labelledby="services-title">
      <div className="container">
        <header className={s.sectionHead}>
          <Rise className="display" id="services-title">
            What we build.
          </Rise>
          <p className="lede" data-reveal>
            Tell us the problem. We will tell you what it takes to solve it, and what it costs,
            before any work begins.
          </p>
        </header>

        <div className={s.bento} data-reveal="stagger">
          <article className={`${s.tile} ${s.tileWeb}`} data-spotlight>
            <TileText service={web} />
            <div className={s.browser} aria-hidden="true">
              <div className={s.browserBar}>
                <span className={s.dots}>
                  <i />
                  <i />
                  <i />
                </span>
                <span className={s.url}>yourcompany.mu</span>
              </div>
              <div className={s.browserBody}>
                <div className={s.siteNav}>
                  <b>Corail Kitchen</b>
                  <span>Menu</span>
                  <span>Visit</span>
                  <span className={s.siteBtn}>Book</span>
                </div>
                <p className={s.siteHero}>Dinner by the lagoon, booked in seconds.</p>
                <div className={s.siteRow}>
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </div>
          </article>

          <article className={`${s.tile} ${s.tileApps} on-dark`} data-spotlight>
            <TileText service={apps} />
            <div className={s.phone} aria-hidden="true">
              <div className={s.phoneScreen}>
                <span className={s.island} />
                <p className={s.appLabel}>Order 1042</p>
                <p className={s.appTitle}>On its way</p>
                <div className={s.track}>
                  <span />
                </div>
                <ul className={s.appSteps}>
                  <li data-done>Confirmed</li>
                  <li data-done>Prepared</li>
                  <li data-now>Out for delivery</li>
                  <li>Delivered</li>
                </ul>
              </div>
            </div>
          </article>

          <article className={`${s.tile} ${s.tileSoftware}`} data-spotlight>
            <TileText service={software} />
            <div className={s.dash} aria-hidden="true">
              <div className={s.dashHead}>
                <b>Invoices</b>
                <span>This month</span>
              </div>
              <div className={s.bars}>
                {[42, 64, 38, 80, 56, 92, 70].map((h, i) => (
                  <span key={i} style={{ "--h": `${h}%`, "--i": i } as React.CSSProperties} />
                ))}
              </div>
              <ul className={s.rows}>
                <li>
                  <span>Lagoon Supplies</span>
                  <span>Rs 48,200</span>
                  <em data-state="paid">Paid</em>
                </li>
                <li>
                  <span>Port Louis Print</span>
                  <span>Rs 12,950</span>
                  <em data-state="due">Due</em>
                </li>
                <li>
                  <span>Moka Logistics</span>
                  <span>Rs 7,400</span>
                  <em data-state="late">Overdue</em>
                </li>
              </ul>
            </div>
          </article>

          <article className={`${s.tile} ${s.tileSmall}`} data-spotlight>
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

          <article className={`${s.tile} ${s.tileSmall}`} data-spotlight>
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

function Champions() {
  return (
    <section className={`section on-dark ${s.champions}`} data-tone="dark" aria-labelledby="champions-title">
      <div className="container">
        <header className={s.sectionHead}>
          <Rise className="display" id="champions-title">
            We started by winning.
          </Rise>
          <p className="lede" data-reveal>
            Black Reef began as a hackathon team at Middlesex University Mauritius. We took first
            place at Hack the Campus, then decided to keep building, this time for clients.
          </p>
        </header>
      </div>
      <figure className={s.photo} data-clip>
        <Image
          src="/media/champions.webp"
          alt="Three Black Reef founders in matching robes and straw hats holding the Hack the Campus champions trophy, next to a member of the judging panel."
          width={1600}
          height={900}
          sizes="100vw"
        />
      </figure>
      <div className="container">
        <p className={s.caption} data-reveal>
          Hack the Campus champions, Middlesex University Mauritius.{" "}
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
