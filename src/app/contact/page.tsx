import type { Metadata } from "next";
import { PageMotion } from "@/components/Motion";
import { ContactForm } from "@/components/ContactForm";
import { Faces } from "@/components/Faces";
import { site } from "@/lib/site";
import { contactGraph, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import s from "./contact.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Contact us for a fixed-price quote",
  description:
    "Tell Team BlackReef about your website, app or software project. We reply within one business day with next steps and, after a short call, a fixed quote.",
  path: "/contact",
});

const lines = [
  { label: "Email", value: site.email, href: `mailto:${site.email}` },
  { label: "Instagram", value: site.instagramHandle, href: site.instagram },
  { label: "LinkedIn", value: "Team BlackReef", href: site.linkedin },
  { label: "Based in", value: `${site.location}, working with clients worldwide` },
];

export default function ContactPage() {
  return (
    <>
      <JsonLd data={contactGraph} />
      <PageMotion />
      <section className={s.page} aria-labelledby="contact-title">
        <div className={`container ${s.grid}`}>
          <div className={s.intro}>
            <h1 id="contact-title" className="h1">
              Start a project.
            </h1>
            <p className={`h3 ${s.quote}`}>
              “Tell us what you want to build. We reply within one business day, usually to set up a short
              call.”
            </p>
            <p className={s.who}>
              <Faces size={40} />
              <span>The founders</span>
            </p>
            <dl className={s.lines}>
              {lines.map((l) => (
                <div key={l.label}>
                  <dt>{l.label}</dt>
                  <dd>
                    {l.href ? (
                      <a
                        href={l.href}
                        {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      >
                        {l.value}
                      </a>
                    ) : (
                      l.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <ContactForm />
        </div>
      </section>
    </>
  );
}
