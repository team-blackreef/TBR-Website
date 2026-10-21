import type { Metadata } from "next";
import Image from "next/image";
import { PageMotion } from "@/components/Motion";
import { Rise } from "@/components/Type";
import { BrandMark } from "@/components/BrandMark";
import { CtaBand } from "@/components/CtaBand";
import { team } from "@/lib/site";
import { aboutGraph, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import s from "./about.module.css";

export const metadata: Metadata = pageMetadata({
  title: "About our team in Mauritius",
  description:
    "Team BlackReef is a team of five builders in Mauritius who started as Finnovate Hackathon 2026 winners and Hack the Campus runners-up and now build software for clients.",
  path: "/about",
});

const values = [
  {
    title: "Small things, done carefully.",
    text: "Good software is thousands of small decisions made well. We sweat the loading states, the error messages and the edge cases, because that is what people notice.",
  },
  {
    title: "Built to last.",
    text: "We choose proven, well-supported technology and write code another team could pick up tomorrow. You should never be stuck with us.",
  },
  {
    title: "Plain talk.",
    text: "Clear quotes, honest timelines, and a straight answer when something is not worth building. No jargon, no surprises on the invoice.",
  },
];

export default function AboutPage() {
  return (
    <>
      <JsonLd data={aboutGraph} />
      <PageMotion />
      <section className={`${s.hero} on-dark`} data-tone="dark" aria-labelledby="about-title">
        <div className="container">
          <h1 id="about-title" className={`display ${s.title}`}>
            A small team that builds carefully.
          </h1>
          <p className={`lede ${s.lede}`}>
            We are five builders based in Mauritius. We started as a hackathon team and realised we
            liked building for other people even more than building for judges.
          </p>
        </div>
      </section>

      <section className={`section on-dark ${s.story}`} data-tone="dark" aria-labelledby="story-title">
        <div className={`container ${s.storyGrid}`}>
          <div className={s.storyText}>
            <Rise className="headline" id="story-title">
              From a hackathon to a company.
            </Rise>
            <div data-reveal="stagger" className={s.paras}>
              <p>
                Team BlackReef started as a student team at Middlesex University Mauritius. We came second
                at Hack the Campus, a capture-the-flag competition, and won first place at Finnovate
                Hackathon 2026, where we designed and built a working product against the clock in
                72 hours.
              </p>
              <p>
                What stayed with us was not the placings. It was how much a small, focused team can
                build when everyone owns their part. So we kept going, and set up Team BlackReef to do the
                same work for businesses in Mauritius and beyond.
              </p>
              <p>
                The name comes from the reef that surrounds the island: built slowly, from thousands
                of small pieces, until it is strong enough to hold back the ocean.
              </p>
            </div>
          </div>
          <div className={s.markWrap} data-reveal data-drift="0.08">
            <BrandMark className={s.mark} />
          </div>
        </div>
      </section>

      <section className="section" data-tone="light" aria-labelledby="team-title">
        <div className="container">
          <header className={s.head}>
            <Rise className="display" id="team-title">
              The team.
            </Rise>
            <p className="lede" data-reveal>
              Every project is designed and built by the founders. When you work with Team BlackReef,
              these are the people you work with.
            </p>
          </header>
          <ul className={s.team} data-reveal="stagger">
            {team.map((m) => (
              <li key={m.name} className={s.member} data-drift={["0.03", "0.07", "0.03", "0.07", "0.03"][team.indexOf(m)] ?? "0.03"}>
                {m.website ? (
                  <a className={s.portrait} href={m.website} target="_blank" rel="noopener noreferrer">
                    <Portrait m={m} />
                  </a>
                ) : (
                  <div className={s.portrait}>
                    <Portrait m={m} />
                  </div>
                )}
                <h3 className={s.name}>{m.name}</h3>
                <p className="muted">{m.role}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section on-mist" data-tone="light" aria-labelledby="values-title">
        <div className="container">
          <header className={s.head}>
            <Rise className="display" id="values-title">
              How we work.
            </Rise>
          </header>
          <ul className={s.values} data-reveal="stagger">
            {values.map((v) => (
              <li key={v.title}>
                <h3 className="title">{v.title}</h3>
                <p className="muted">{v.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand title="Build something with us." />
    </>
  );
}

function Portrait({ m }: { m: (typeof team)[number] }) {
  return (
    <>
      <Image src={m.photo} alt={`${m.fullName ?? m.name}, ${m.role} of Team BlackReef`} width={800} height={1000} sizes="(max-width: 640px) 50vw, 20vw" />
      <Image
        className={s.color}
        src={m.photo.replace(".webp", "-color.webp")}
        alt=""
        width={800}
        height={1000}
        sizes="(max-width: 640px) 50vw, 20vw"
      />
    </>
  );
}
