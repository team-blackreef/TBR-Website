import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageMotion } from "@/components/Motion";
import { Rise } from "@/components/Type";
import { CtaBand } from "@/components/CtaBand";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { Chevron } from "@/components/Chevron";
import { services, steps } from "@/lib/site";
import { servicePages } from "@/lib/servicePages";
import { pageMetadata, servicePageGraph, type Path } from "@/lib/seo";
import { stages } from "../stages";
import s from "../services.module.css";

type Params = { params: Promise<{ slug: string }> };

const find = (slug: string) => services.find((sv) => sv.id === slug);

export function generateStaticParams() {
  return services.map((sv) => ({ slug: sv.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const sv = find((await params).slug);
  if (!sv) return {};
  const page = servicePages[sv.id];
  return pageMetadata({ title: page.title, description: page.description, path: `/services/${sv.id}` as Path });
}

export default async function ServicePage({ params }: Params) {
  const sv = find((await params).slug);
  if (!sv) notFound();
  const page = servicePages[sv.id];
  const stage = stages[sv.id];

  return (
    <>
      <JsonLd data={servicePageGraph(sv.id)} />
      <PageMotion />
      <section className={s.hero} data-tone="light" aria-labelledby="service-title">
        <div className="container">
          <nav aria-label="Breadcrumb" className={s.crumbs}>
            <Link href="/services">Services</Link> <span aria-hidden="true">/</span> {sv.name}
          </nav>
          <h1 id="service-title" className={`display ${s.title} ${s.titleWide}`}>
            {page.h1}
          </h1>
          {page.intro.map((p) => (
            <p key={p} className="lede">
              {p}
            </p>
          ))}
          <div className={s.heroActions}>
            <Link href="/contact" className="btn btn-solid">
              Get a fixed-price quote
            </Link>
          </div>
        </div>
      </section>

      <section className={s.service} data-tone="light" aria-labelledby="included-title">
        <div className={`container ${s.grid}`}>
          <div className={s.intro}>
            <Rise className="headline" id="included-title">
              What is included
            </Rise>
            <p className={s.summary} data-reveal>
              {sv.summary}
            </p>
            <p className="muted" data-reveal>
              {sv.detail}
            </p>
          </div>
          <div className={s.detail}>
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
            <h2 className={s.label}>A good fit for</h2>
            <p data-reveal>{sv.fit}</p>
          </div>
        </div>
        <div className={`container ${s.stage}`}>
          <figure className={s.photo} data-reveal>
            <Image src={stage.photo} alt={stage.alt} width={960} height={640} sizes="(max-width: 820px) 100vw, 560px" priority />
            <figcaption>{stage.caption}</figcaption>
          </figure>
          <div className={s.demo} data-reveal>
            {stage.demo}
          </div>
        </div>
      </section>

      <section className={`section ${s.how}`} data-tone="light" aria-labelledby="how-title">
        <div className="container">
          <Rise className="headline" id="how-title">
            How a project runs
          </Rise>
          <ol className={s.steps} data-reveal="stagger">
            {steps.map((st, i) => (
              <li key={st.name}>
                <span className={s.stepNum}>{String(i + 1).padStart(2, "0")}</span>
                <h3 className="title">{st.name}</h3>
                <p className="muted">{st.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Faq faqs={page.faqs} />

      <nav className={`section ${s.others}`} aria-labelledby="others-title">
        <div className="container">
          <h2 id="others-title" className={s.label}>
            Other services
          </h2>
          <ul>
            {services
              .filter((o) => o.id !== sv.id)
              .map((o) => (
                <li key={o.id}>
                  <Link href={`/services/${o.id}`}>
                    {o.name} <Chevron />
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </nav>

      <CtaBand title="Let's scope it together." />
    </>
  );
}
