import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { PageMotion } from "@/components/Motion";
import { Rise } from "@/components/Type";
import { Carousel } from "@/components/Carousel";
import { FaqTabs } from "@/components/FaqTabs";
import { Faces } from "@/components/Faces";
import { Arrow, ArrowUpRight, Browser, Check, Code, Globe, Key, Lifebuoy, Lock, Pen, Phone, Receipt, Shield, Users } from "@/components/Icons";
import { WebsiteWidget } from "@/components/widgets/WebsiteWidget";
import { AppWidget } from "@/components/widgets/AppWidget";
import { InvoiceWidget } from "@/components/widgets/InvoiceWidget";
import { SecurityWidget } from "@/components/widgets/SecurityWidget";
import { CompareWidget } from "@/components/widgets/services/CompareWidget";
import { UptimeWidget } from "@/components/widgets/services/UptimeWidget";
import { commitments, services, steps } from "@/lib/site";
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
      <Process />
      <Services />
      <Origin />
      <Commitments />
      <Problems />
      <Questions />
      <Closing />
    </>
  );
}

function Hero() {
  return (
    <section className={s.hero} data-hero aria-labelledby="hero-title">
      <div className={s.heroBg} aria-hidden="true">
        <Image src="/media/reef.webp" alt="" fill preload sizes="100vw" className={s.heroPhoto} data-zoom />
        <div className={s.heroShade} />
      </div>
      <div className={`container ${s.heroCopy}`} data-hero-copy>
        <h1 id="hero-title" className={`h1 ${s.heroTitle}`}>
          Software, built properly.
        </h1>
        <p className={`body1 ${s.heroLede}`}>
          Team BlackReef is a software studio in Mauritius. We design and build websites, mobile apps
          and custom software for businesses that want it done right the first time.
        </p>
        <div className={s.actions}>
          <Link href="/contact" className="btn btn-primary">
            Start a project
            <Arrow />
          </Link>
          <Link href="/services" className="btn btn-secondary">
            See what we do
          </Link>
        </div>
      </div>
      <div className={`container ${s.heroShotWrap}`}>
        <figure className={s.heroShot} data-tilt>
          <Image
            src="/media/hackathon-build.webp"
            alt="Team BlackReef at work during a hackathon, gathered around laptops at a long table in a university hall."
            width={1200}
            height={918}
            sizes="(max-width: 1200px) 100vw, 1152px"
            preload
          />
        </figure>
      </div>
    </section>
  );
}

function SectionHead({ id, title, children, wide }: { id: string; title: string; children?: React.ReactNode; wide?: boolean }) {
  return (
    <header className={wide ? `${s.head} ${s.headWide}` : s.head}>
      <Rise className="h2" id={id}>
        {title}
      </Rise>
      {children ? (
        <p className="body1" data-reveal>
          {children}
        </p>
      ) : null}
    </header>
  );
}

function Process() {
  return (
    <section id="process" className="section" aria-labelledby="process-title">
      <div className="container">
        <SectionHead id="process-title" title="How a project runs." wide>
          Five stages, the same every time. You always know what is happening, what comes next, and what it
          costs.
        </SectionHead>
        <ol className={s.steps} data-reveal="stagger">
          {steps.map((step, i) => (
            <li key={step.name}>
              <span className="caption">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="h3">{step.name}</h3>
              <p className={`body2 ${s.soft}`}>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const demos = {
  websites: { icon: <Browser />, demo: <WebsiteWidget /> },
  apps: { icon: <Phone />, demo: <AppWidget /> },
  software: { icon: <Code />, demo: <InvoiceWidget /> },
  design: { icon: <Pen />, demo: <CompareWidget /> },
  security: { icon: <Shield />, demo: <SecurityWidget /> },
  care: { icon: <Lifebuoy />, demo: <UptimeWidget /> },
} as const;

function Services() {
  return (
    <section className="section" aria-labelledby="services-title">
      <div className="container">
        <SectionHead id="services-title" title="Six services, one team.">
          Tell us the problem. We will tell you what it takes to solve it, and what it costs, before any
          work begins.
        </SectionHead>
        <div data-reveal>
          <Carousel label="Services">
            {services.map((sv) => (
              <article key={sv.id} className={s.card}>
                <div className={s.cardDemo}>{demos[sv.id].demo}</div>
                <div className={s.cardText}>
                  <h3 className="h4">
                    {demos[sv.id].icon}
                    <Link href={`/services/${sv.id}`}>{sv.name}</Link>
                  </h3>
                  <p className={`body2 ${s.soft}`}>{sv.summary}</p>
                </div>
              </article>
            ))}
          </Carousel>
        </div>
      </div>
    </section>
  );
}

const stats = [
  { n: 72, unit: "h", label: "to a working product, against the clock" },
  { n: 5, unit: "", label: "founders who build every project" },
  { n: 6, unit: "", label: "services, one team" },
];

function Origin() {
  return (
    <section className="section" aria-labelledby="origin-title">
      <div className={`container ${s.origin}`}>
        <figure className={s.photoCard} data-reveal>
          <div className={s.photoCardShot}>
            <Image
              src="/media/finnovate-team.webp"
              alt="Four Team BlackReef founders at their laptops at a hackathon table, smiling at the camera."
              fill
              sizes="(max-width: 1200px) 100vw, 560px"
              className={s.photoCardImg}
            />
            <span className={s.badge}>
              <span aria-hidden="true" />
              Where we started
            </span>
          </div>
          <figcaption className={s.photoCardText}>
            <p className={s.big}>6</p>
            <div>
              <p className="h3">hackathons and tech competitions, with an award at every one</p>
              <p className={`body2 ${s.soft}`}>
                From capture-the-flag security challenges to product builds against the clock, always as one team.
              </p>
            </div>
          </figcaption>
        </figure>
        <div className={s.statsCard} data-reveal>
          <Rise className="h2" id="origin-title">
            We started by winning.
          </Rise>
          <dl className={s.stats}>
            {stats.map((st) => (
              <div key={st.label}>
                <dt>
                  <span data-count={st.n}>{st.n}</span>
                  {st.unit}
                </dt>
                <dd className={`body2 ${s.soft}`}>{st.label}</dd>
              </div>
            ))}
          </dl>
          <Link href="/about" className="text-link">
            Meet the team <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}

const commitmentIcons = [<Receipt key="r" />, <Key key="k" />, <Users key="u" />, <Globe key="g" />];

// Tick marks around the dial, every 6 degrees, longer every 30.
const ticks = Array.from({ length: 60 }, (_, i) => {
  const a = (i * 6 * Math.PI) / 180;
  const long = i % 5 === 0;
  const r1 = long ? 172 : 178;
  const r2 = 186;
  return { x1: 190 + r1 * Math.sin(a), y1: 190 - r1 * Math.cos(a), x2: 190 + r2 * Math.sin(a), y2: 190 - r2 * Math.cos(a), long };
});

function Commitments() {
  return (
    <section className={`section ${s.commit}`} aria-labelledby="commit-title">
      <div className={s.commitBg} aria-hidden="true">
        <Image src="/media/waves.webp" alt="" fill sizes="100vw" className={s.commitPhoto} />
      </div>
      <div className={`container ${s.commitInner}`}>
        <header className={s.centerHead}>
          <Rise className="h2" id="commit-title">
            What you can count on.
          </Rise>
          <p className="body1" data-reveal>
            However big the project, these four things hold.
          </p>
        </header>

        <div className={s.dial} aria-hidden="true" data-reveal>
          <svg viewBox="0 0 380 380">
            <circle cx="190" cy="190" r="186" fill="none" stroke="rgba(255,255,255,0.16)" />
            {ticks.map((t, i) => (
              <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke={t.long ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.28)"} strokeWidth={t.long ? 1.5 : 1} />
            ))}
          </svg>
          <div className={s.disc}>
            <span className={s.lockTile}>
              <Lock />
            </span>
            <span className="caption">Agreed</span>
          </div>
        </div>

        <ul className={s.principles} data-reveal="stagger">
          {commitments.map((c, i) => (
            <li key={c.title}>
              <span className={s.principleIcon}>{commitmentIcons[i]}</span>
              <h3 className="h4">{c.title}</h3>
              <p className={`body2 ${s.soft}`}>{c.text}</p>
            </li>
          ))}
        </ul>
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
    <section className="section" aria-labelledby="problems-title">
      <div className={`container ${s.problems}`}>
        <header className={s.problemsHead}>
          <Rise className="h2" id="problems-title">
            Sound familiar?
          </Rise>
          <p className="body1" data-reveal>
            Most projects start with a sentence like one of these. Here is what we would build for each.
          </p>
        </header>
        <ul className={s.problemList} data-reveal="stagger">
          {problems.map((p) => (
            <li key={p.said}>
              <Link href={`/services/${p.service}`} className={s.problem}>
                <q className="h3">{p.said}</q>
                <span className={`body2 ${s.soft}`}>
                  <Arrow />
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

function Questions() {
  return (
    <section className="section" aria-labelledby="faq-title">
      <div className="container">
        <header className={s.centerHead}>
          <Rise className="h2" id="faq-title">
            Questions, answered.
          </Rise>
          <p className="body1" data-reveal>
            The things people ask us before a first call.
          </p>
        </header>
        <div className={s.faq} data-reveal>
          <FaqTabs />
          <p className={s.still}>
            <Faces size={28} />
            <span className={s.soft}>Still have questions?</span>
            <Link href="/contact">Talk to us</Link>
          </p>
        </div>
      </div>
    </section>
  );
}

const promises = [
  "A reply within one business day",
  "A written proposal with a fixed price",
  "An honest answer if we are not the right fit",
];

const proposal = [
  ["Scope", "Six pages, online booking and a menu you can edit"],
  ["Timeline", "Five weeks, in four stages"],
  ["Price", "Fixed, agreed before work begins"],
  ["Ownership", "Code, domain and accounts in your name"],
] as const;

function Closing() {
  return (
    <section className="section" aria-labelledby="cta-title">
      <div className="container">
        <div className={s.stage}>
          <Image src="/media/water.webp" alt="" fill sizes="(max-width: 1280px) 100vw, 1280px" className={s.stagePhoto} />
          <div className={s.stageCopy}>
            <Rise className="h2" id="cta-title">
              Have something in mind?
            </Rise>
            <ul className={s.promises}>
              {promises.map((p) => (
                <li key={p}>
                  <span>
                    <Check />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
            <div className={s.actions}>
              <Link href="/contact" className="btn btn-primary">
                Start a project
                <Arrow />
              </Link>
              <a href="mailto:contact@teamblackreef.com" className="btn btn-secondary">
                Email us
              </a>
            </div>
            <p className={s.proof}>
              <Faces size={28} />
              Designed and built by the founders
            </p>
          </div>

          {/* An example of the proposal every project starts with. */}
          <div className={s.window} aria-hidden="true">
            <div className={s.windowBar}>
              <span />
              <span />
              <span />
            </div>
            <div className={s.proposal}>
              <p className="caption">Proposal</p>
              <p className="h3">Corail Kitchen website</p>
              <dl>
                {proposal.map(([k, v]) => (
                  <div key={k}>
                    <dt className="caption">{k}</dt>
                    <dd className="body2">{v}</dd>
                  </div>
                ))}
              </dl>
              <span className={s.approve}>
                Approve and start
                <ArrowUpRight />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
