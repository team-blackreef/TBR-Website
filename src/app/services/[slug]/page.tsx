import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageMotion } from "@/components/Motion";
import { FaqList } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { Arrow, ArrowLeft, ArrowUpRight, Check } from "@/components/Icons";
import { services } from "@/lib/site";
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
  const facts = [
    ["Built by", "The founders"],
    ["Where", "Mauritius and remote"],
    ["Price", "Fixed, agreed upfront"],
    ["Timeline", sv.timeline],
  ];

  return (
    <>
      <JsonLd data={servicePageGraph(sv.id)} />
      <PageMotion />

      <section className={s.detailHero} aria-labelledby="service-title">
        <div className={`container ${s.detailHead}`}>
          <Link href="/services" className={`btn btn-secondary ${s.back}`}>
            <ArrowLeft />
            All services
          </Link>
          <p className="caption">{sv.name}</p>
          <h1 id="service-title" className={`h1 ${s.detailTitle}`}>
            {page.h1}
          </h1>
          <p className={`body1 ${s.detailSummary}`}>{sv.summary}</p>
          <dl className={s.facts}>
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="caption">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className={`container ${s.article}`}>
        <section aria-labelledby="about-service">
          <h2 id="about-service" className="h3">
            About this service
          </h2>
          {page.intro.map((p) => (
            <p key={p} className={`body2 ${s.soft}`}>
              {p}
            </p>
          ))}
        </section>

        <section aria-labelledby="included-title">
          <h2 id="included-title" className="h3">
            What is included
          </h2>
          <ul className={s.includes}>
            {sv.includes.map((item) => (
              <li key={item}>
                <Check />
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="fit-title">
          <h2 id="fit-title" className="h3">
            A good fit for
          </h2>
          <p className={`body2 ${s.soft}`}>{sv.fit}</p>
        </section>

        <figure className={s.stage} data-reveal>
          <div className={s.demo}>{stage.demo}</div>
          <figcaption className="caption">{stage.caption}</figcaption>
        </figure>

        <section aria-labelledby="faq-title">
          <h2 id="faq-title" className="h3">
            Questions
          </h2>
          <FaqList faqs={page.faqs} />
        </section>

        <section className={s.talk} aria-labelledby="talk-title">
          <h2 id="talk-title" className="h2">
            Talk to us about this.
          </h2>
          <p className={`body2 ${s.soft}`}>
            Tell us what you need. After a short call you get a written proposal with a fixed price, before any
            work begins.
          </p>
          <Link href="/contact" className="btn btn-primary">
            Start a project
            <Arrow />
          </Link>
        </section>

        <nav className={s.others} aria-labelledby="others-title">
          <h2 id="others-title" className="caption">
            Other services
          </h2>
          <ul>
            {services
              .filter((o) => o.id !== sv.id)
              .map((o) => (
                <li key={o.id}>
                  <Link href={`/services/${o.id}`}>
                    {o.name}
                    <ArrowUpRight />
                  </Link>
                </li>
              ))}
          </ul>
        </nav>
      </div>
    </>
  );
}
