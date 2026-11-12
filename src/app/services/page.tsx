import type { Metadata } from "next";
import Link from "next/link";
import { PageMotion } from "@/components/Motion";
import { Rise } from "@/components/Type";
import { Arrow, ArrowUpRight } from "@/components/Icons";
import { GLYPH_PATH } from "@/components/Logo";
import { services } from "@/lib/site";
import { pageMetadata, servicesGraph } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import s from "./services.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Website, app and software development services",
  description:
    "Websites, mobile apps, custom software, product design, cybersecurity and ongoing support from Team BlackReef, a software studio in Mauritius. Fixed quotes before any work begins.",
  path: "/services",
});

const models = [
  {
    name: "A project",
    text: "A fixed scope, a fixed price and a delivery date, agreed in a written proposal before we start. Weekly releases while we build, then handover and training. Best when you know what you need built.",
  },
  {
    name: "An ongoing partnership",
    text: "A monthly block of design and development time for products that keep evolving, with priority support and regular roadmap reviews. Best when you need a team on hand, not a one-off build.",
  },
];

export default function ServicesPage() {
  return (
    <>
      <JsonLd data={servicesGraph} />
      <PageMotion />

      <section className={s.hero} aria-labelledby="services-title">
        <div className={`container ${s.heroGrid}`}>
          <div className={s.heroCopy}>
            <h1 id="services-title" className="h1">
              Everything it takes to ship.
            </h1>
            <p className={`body2 ${s.soft} ${s.heroText}`}>
              Design, engineering and support under one roof. Pick one service or all six: either way you
              get one team, one plan and one price agreed before we begin.
            </p>
            <div className={s.heroActions}>
              <Link href="/services#list" className="btn btn-primary">
                See the six services
                <Arrow />
              </Link>
              <span className="caption">Fixed price, agreed before we begin</span>
            </div>
          </div>
          {/* The reef glyph drawn as a single line, lit from below. */}
          <div className={s.heroArt} aria-hidden="true">
            <div className={s.beam} />
            <svg viewBox="0 0 586 636">
              <path
                transform="translate(0 636) scale(.1 -.1)"
                d={GLYPH_PATH}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.25"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>
        </div>
      </section>

      <section id="list" className="section" aria-labelledby="list-title">
        <div className="container">
          <header className={s.head}>
            <Rise className="h2" id="list-title">
              Six services, one team.
            </Rise>
            <p className="body1" data-reveal>
              Each one is scoped, priced and built the same way. Open a service to see what is included.
            </p>
          </header>
          <ul className={s.rows} data-reveal="stagger">
            {services.map((sv) => (
              <li key={sv.id}>
                <Link href={`/services/${sv.id}`} className={s.row}>
                  <span className={s.rowName}>{sv.name}</span>
                  <span className={s.rowCell}>{sv.timeline}</span>
                  <span className={`${s.rowCell} ${s.rowWide}`}>Mauritius and remote</span>
                  <span className={`${s.rowCell} ${s.rowWide}`}>Fixed, agreed upfront</span>
                  <ArrowUpRight className={s.rowArrow} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="models-title">
        <div className="container">
          <header className={s.head}>
            <Rise className="h2" id="models-title">
              Two ways to work with us.
            </Rise>
            <p className="body1" data-reveal>
              Not sure which fits? <Link href="/contact" className="text-link">Tell us about your project</Link> and
              we will recommend one.
            </p>
          </header>
          <ul className={s.models} data-reveal="stagger">
            {models.map((m, i) => (
              <li key={m.name}>
                <span className="caption">
                  {i + 1} of {models.length}
                </span>
                <div>
                  <h3 className="h3">{m.name}</h3>
                  <p className={`body2 ${s.soft}`}>{m.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
