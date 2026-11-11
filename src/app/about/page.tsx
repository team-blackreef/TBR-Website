import type { Metadata } from "next";
import Image from "next/image";
import { PageMotion } from "@/components/Motion";
import { Rise } from "@/components/Type";
import { CtaBand } from "@/components/CtaBand";
import { team } from "@/lib/site";
import { aboutGraph, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { TeamCard } from "./TeamCard";
import s from "./about.module.css";

export const metadata: Metadata = pageMetadata({
  title: "About our team in Mauritius",
  description:
    "Team BlackReef is a team of five builders in Mauritius who started as Finnovate Hackathon 2026 winners and Hack the Campus runners-up and now build software for clients.",
  path: "/about",
});

const values = [
  {
    title: "We design the small states too.",
    text: "Good software is thousands of small decisions made well. Loading states, error messages and edge cases get designed, not left to chance, because that is what people notice.",
  },
  {
    title: "Code another team could take over.",
    text: "We choose proven, well-supported technology and write it so another team could pick it up tomorrow. You should never be stuck with us.",
  },
  {
    title: "A straight answer, even when it is no.",
    text: "Clear quotes, honest timelines, and we will tell you when something is not worth building. No jargon, no surprises on the invoice.",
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
            Five founders who build every project themselves.
          </h1>
          <p className={`lede ${s.lede}`}>
            We are based in Mauritius. We started as a hackathon team and realised we liked building
            for other people even more than building for judges.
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
          <figure className={s.storyPhoto} data-reveal>
            <Image
              src="/media/hackathon-build.webp"
              alt="Team BlackReef at work during a hackathon, gathered around laptops at a long table in a university hall."
              width={1200}
              height={918}
              sizes="(max-width: 820px) 100vw, 480px"
            />
          </figure>
        </div>
      </section>

      <section className="section" data-tone="light" aria-labelledby="team-title">
        <div className="container">
          <header className={s.head}>
            <Rise className="display" id="team-title">
              The team.
            </Rise>
            <p className="lede" data-reveal>
              Every project is designed and built by the founders, so these are the people you work
              with. Tap a portrait to find each of us online.
            </p>
          </header>
          <ul className={s.team} data-reveal="stagger">
            {team.map((m) => (
              <li key={m.name} className={s.member}>
                <TeamCard m={m} />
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
