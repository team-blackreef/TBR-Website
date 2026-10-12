import type { Metadata } from "next";
import { PageMotion } from "@/components/Motion";
import { ContactForm } from "@/components/ContactForm";
import { site } from "@/lib/site";
import { contactGraph, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import s from "./contact.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Contact us for a fixed-price quote",
  description:
    "Tell Team Black Reef about your website, app or software project. We reply within one business day with next steps and, after a short call, a fixed quote.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <JsonLd data={contactGraph} />
      <PageMotion />
      <section className={s.page} data-tone="light" aria-labelledby="contact-title">
        <div className={`container ${s.grid}`}>
          <div className={s.intro}>
            <h1 id="contact-title" className={`display ${s.title}`}>
              Start a project.
            </h1>
            <p className="lede">
              Tell us what you want to build. We reply within one business day, usually to set up a
              short call. After the call you get a written proposal with a fixed price.
            </p>

            <dl className={s.details}>
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${site.email}`} className="text-link">
                    {site.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt>Instagram</dt>
                <dd>
                  <a href={site.instagram} className="text-link" target="_blank" rel="noopener noreferrer">
                    {site.instagramHandle}
                  </a>
                </dd>
              </div>
              <div>
                <dt>LinkedIn</dt>
                <dd>
                  <a href={site.linkedin} className="text-link" target="_blank" rel="noopener noreferrer">
                    Team BlackReef
                  </a>
                </dd>
              </div>
              <div>
                <dt>Based in</dt>
                <dd>{site.location}, working with clients worldwide</dd>
              </div>
            </dl>
          </div>

          <div className={s.card}>
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
