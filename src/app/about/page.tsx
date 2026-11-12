import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageMotion } from "@/components/Motion";
import { Rise } from "@/components/Type";
import { Arrow, Chat, Handoff, Layers } from "@/components/Icons";
import { team } from "@/lib/site";
import { aboutGraph, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { TeamPicker } from "./TeamPicker";
import { Clock } from "./Clock";
import s from "./about.module.css";

export const metadata: Metadata = pageMetadata({
  title: "About our team in Mauritius",
  description:
    "Team BlackReef is a team of five builders in Mauritius who have won awards at six hackathons and tech competitions together and now build software for clients.",
  path: "/about",
});

const values = [
  {
    icon: <Layers />,
    title: "We design the small states too.",
    text: "Good software is thousands of small decisions made well. Loading states, error messages and edge cases get designed, not left to chance, because that is what people notice.",
  },
  {
    icon: <Handoff />,
    title: "Code another team could take over.",
    text: "We choose proven, well-supported technology and write it so another team could pick it up tomorrow. You should never be stuck with us.",
  },
  {
    icon: <Chat />,
    title: "A straight answer, even when it is no.",
    text: "Clear quotes, honest timelines, and we will tell you when something is not worth building. No jargon, no surprises on the invoice.",
  },
];

const names = team.map((m) => m.name).join(", ").replace(/, ([^,]*)$/, " and $1");

export default function AboutPage() {
  const [first, ...rest] = team;
  return (
    <>
      <JsonLd data={aboutGraph} />
      <PageMotion />

      <section className={s.note} aria-labelledby="about-title">
        <div className={`container ${s.noteGrid}`}>
          <figure className={s.notePhoto} data-reveal>
            <div>
              <Image
                src="/media/hackathon-build.webp"
                alt="Team BlackReef at work during a hackathon, gathered around laptops at a long table in a university hall."
                width={1200}
                height={918}
                sizes="(max-width: 810px) 100vw, 300px"
                preload
              />
            </div>
            <figcaption className="caption">Building against the clock at a university hackathon in Mauritius.</figcaption>
          </figure>

          <article className={s.letter}>
            <p className={`caption ${s.meta}`}>
              <span>A note from the founders</span>
              <span>Mauritius, 2026</span>
            </p>
            <Rise as="h1" className={`h2 ${s.opening}`} id="about-title">
              Five founders who build every project themselves.
            </Rise>
            <div className={`body2 ${s.body}`} data-reveal>
              <p>
                Team BlackReef started as a student team at Middlesex University Mauritius. Together we have
                taken on six hackathons and tech competitions, from capture-the-flag security challenges to
                product builds against the clock, and come away with an award from every one.
              </p>
              <p>
                What stayed with us was not the awards. It was how much a small, focused team can build when
                everyone owns their part. So we kept going, and set up Team BlackReef to do the same work for
                businesses in Mauritius and beyond.
              </p>
              <p>
                The name comes from the reef that surrounds the island: built slowly, from thousands of small
                pieces, until it is strong enough to hold back the ocean.
              </p>
            </div>
            <p className={`caption ${s.signoff}`}>{names}</p>
          </article>
        </div>
      </section>

      <section className="section" aria-labelledby="values-title">
        <div className="container">
          <header className={s.headWide}>
            <Rise className="h2" id="values-title">
              How we work.
            </Rise>
            <p className="body1" data-reveal>
              Three habits that shape every project, whatever its size.
            </p>
          </header>
          <ul className={s.values} data-reveal="stagger">
            {values.map((v) => (
              <li key={v.title}>
                <div className={s.valueArt} aria-hidden="true">
                  {v.icon}
                </div>
                <div className={s.valueText}>
                  <h3 className="h3">{v.title}</h3>
                  <p className={`body2 ${s.soft}`}>{v.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="team-title">
        <div className="container">
          <header className={s.head}>
            <Rise className="h2" id="team-title">
              The team.
            </Rise>
            <p className="body1" data-reveal>
              Every project is designed and built by the founders, so these are the people you work with.
            </p>
          </header>
          <div data-reveal>
            <TeamPicker />
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="place-title">
        <div className="container">
          <header className={s.centerHead}>
            <Rise className="h2" id="place-title">
              Based in Mauritius.
            </Rise>
            <p className="body1" data-reveal>
              We work with clients on the island and abroad, and keep part of our day aligned with your time
              zone.
            </p>
          </header>
          <div className={s.place} data-reveal>
            <p className={s.placeTop}>
              <span className="h3">Mauritius</span>
              <span className="caption">UTC+4</span>
            </p>
            <Clock className={s.clock} />
            <div className={s.placePhoto}>
              <Image src="/media/reef.webp" alt="The reef off Le Morne, Mauritius, from the air." fill sizes="(max-width: 1280px) 100vw, 1150px" />
            </div>
            <p className="caption">Working with clients on the island and abroad</p>
          </div>
        </div>
      </section>

      <section className={`section ${s.join}`} aria-labelledby="join-title">
        <div className="container">
          <h2 id="join-title" className={s.joinTitle} data-reveal>
            Build{" "}
            <span className={s.pills} aria-hidden="true">
              <Pill src={first.photo} />
            </span>{" "}
            something
            <br />
            <span className={s.pills} aria-hidden="true">
              {rest.map((m) => (
                <Pill key={m.slug} src={m.photo} />
              ))}
              {/* The sixth seat, left open for the client. A pointer shortcut to the
                  contact page; keyboard and screen reader users get the button below. */}
              <Link href="/contact" className={`${s.pill} ${s.seat}`} tabIndex={-1}>
                <span>You?</span>
              </Link>
            </span>{" "}
            with us
          </h2>
          <p className={`body2 ${s.joinText}`} data-reveal>
            Tell us what you are trying to build. We reply within one business day with next steps, or an
            honest answer if we are not the right fit.
          </p>
          <div className={s.joinAction} data-reveal>
            <Link href="/contact" className="btn btn-primary">
              Start a project
              <Arrow />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function Pill({ src }: { src: string }) {
  return (
    <span className={s.pill}>
      <Image src={src} alt="" width={240} height={300} sizes="160px" />
    </span>
  );
}
