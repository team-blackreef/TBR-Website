import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageMotion } from "@/components/Motion";
import { Rise } from "@/components/Type";
import { CtaBand } from "@/components/CtaBand";
import { services } from "@/lib/site";
import { pageMetadata, servicesGraph } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { DeviceWidget } from "@/components/widgets/services/DeviceWidget";
import { NotifyWidget } from "@/components/widgets/services/NotifyWidget";
import { RolesWidget } from "@/components/widgets/services/RolesWidget";
import { CompareWidget } from "@/components/widgets/services/CompareWidget";
import { BackupWidget } from "@/components/widgets/services/BackupWidget";
import { UptimeWidget } from "@/components/widgets/services/UptimeWidget";
import s from "./services.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Website, app and software development services",
  description:
    "Websites, mobile apps, custom software, product design, cybersecurity and ongoing support from Team BlackReef, a software studio in Mauritius. Fixed quotes before any work begins.",
  path: "/services",
});

// A photo of the work and a demo to try, per service.
const stages: Record<(typeof services)[number]["id"], { photo: string; alt: string; caption: string; demo: React.ReactNode }> = {
  websites: {
    photo: "/media/services/websites.webp",
    alt: "A man working on a laptop at a wooden desk by a window",
    caption: "One site, built once, that works on every screen your customers use.",
    demo: <DeviceWidget />,
  },
  apps: {
    photo: "/media/services/apps.webp",
    alt: "Close-up of app icons on a smartphone home screen",
    caption: "Notifications that bring customers back, straight to the right screen.",
    demo: <NotifyWidget />,
  },
  software: {
    photo: "/media/services/software.webp",
    alt: "A team working together around laptops and notebooks",
    caption: "Everyone sees what they need, and every approval is on record.",
    demo: <RolesWidget />,
  },
  design: {
    photo: "/media/services/design.webp",
    alt: "Hand-drawn app wireframes in a notebook next to a phone",
    caption: "From a sketch on paper to a screen your developers can build.",
    demo: <CompareWidget />,
  },
  security: {
    photo: "/media/services/security.webp",
    alt: "A woman checking a tablet in a corridor of server racks",
    caption: "When something gets through, a tested backup is what saves the day.",
    demo: <BackupWidget />,
  },
  care: {
    photo: "/media/services/care.webp",
    alt: "Code on a laptop screen in a bright office",
    caption: "We watch it around the clock, fix it fast, and tell you what happened.",
    demo: <UptimeWidget />,
  },
};

const models = [
  {
    name: "A project",
    text: "A fixed scope, a fixed price and a delivery date, agreed in a written proposal before we start. Best when you know what you need built.",
    points: ["Fixed price", "Weekly releases", "Handover and training"],
  },
  {
    name: "An ongoing partnership",
    text: "A monthly block of design and development time for products that keep evolving. Best when you need a team on hand, not a one-off build.",
    points: ["Monthly plan", "Priority support", "Roadmap reviews"],
  },
];

export default function ServicesPage() {
  return (
    <>
      <JsonLd data={servicesGraph} />
      <PageMotion />
      <section className={s.hero} data-tone="light" aria-labelledby="services-title">
        <div className="container">
          <h1 id="services-title" className={`display ${s.title}`}>
            Everything it takes to ship.
          </h1>
          <p className="lede">
            Design, engineering and support under one roof. Pick one service or all six: either way
            you get one team, one plan and one price agreed before we begin.
          </p>
        </div>
      </section>

      <nav className={s.subnav} aria-label="Services">
        <ul className="container">
          {services.map((sv) => (
            <li key={sv.id}>
              <a href={`#${sv.id}`}>{sv.name}</a>
            </li>
          ))}
        </ul>
      </nav>

      {services.map((sv, i) => (
        <section
          key={sv.id}
          id={sv.id}
          className={`${s.service} ${i % 2 ? "on-mist" : ""}`}
          data-tone="light"
          aria-labelledby={`${sv.id}-title`}
        >
          <span className={s.ghost} data-parallax="0.35" aria-hidden="true">
            {sv.name}
          </span>
          <div className={`container ${s.grid}`}>
            <div className={s.intro}>
              <Rise className="headline" id={`${sv.id}-title`}>
                {sv.name}
              </Rise>
              <p className={s.summary} data-reveal>
                {sv.summary}
              </p>
              <p className="muted" data-reveal>
                {sv.detail}
              </p>
            </div>
            <div className={s.detail}>
              <h3 className={s.label}>What is included</h3>
              <ul className={s.includes} data-reveal="stagger">
                {sv.includes.map((item) => (
                  <li key={item}>
                    <svg viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M5 10.5l3.2 3.2L15 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
              <h3 className={s.label}>A good fit for</h3>
              <p data-reveal>{sv.fit}</p>
            </div>
          </div>
          <div className={`container ${s.stage}`} data-flip={i % 2 ? "" : undefined}>
            <figure className={s.photo} data-reveal>
              <Image src={stages[sv.id].photo} alt={stages[sv.id].alt} width={960} height={640} sizes="(max-width: 820px) 100vw, 560px" />
              <figcaption>{stages[sv.id].caption}</figcaption>
            </figure>
            <div className={s.demo} data-reveal>
              {stages[sv.id].demo}
            </div>
          </div>
        </section>
      ))}

      <section className={`section on-dark ${s.models}`} data-tone="dark" aria-labelledby="models-title">
        <div className="container">
          <Rise className="display" id="models-title">
            Two ways to work with us.
          </Rise>
          <div className={s.modelGrid} data-reveal="stagger">
            {models.map((m) => (
              <article key={m.name} className={s.model} data-spotlight>
                <h3 className="title">{m.name}</h3>
                <p className="muted">{m.text}</p>
                <ul>
                  {m.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <p className={s.note} data-reveal>
            Not sure which fits? <Link href="/contact" className="text-link">Tell us about your project</Link> and
            we will recommend one.
          </p>
        </div>
      </section>

      <CtaBand title="Let's scope it together." />
    </>
  );
}
