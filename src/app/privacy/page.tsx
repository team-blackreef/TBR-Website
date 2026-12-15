import type { Metadata } from "next";
import { PageMotion } from "@/components/Motion";
import { site } from "@/lib/site";
import { pageMetadata, privacyGraph } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import s from "./privacy.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Privacy policy",
  description: "How Team BlackReef collects, uses and protects personal data, in line with the Mauritius Data Protection Act 2017.",
  path: "/privacy",
});

const UPDATED = "15 December 2026";

export default function PrivacyPage() {
  return (
    <>
      <JsonLd data={privacyGraph} />
      <PageMotion />
      <article className={s.page}>
        <div className={`container ${s.wrap}`}>
          <header className={s.head}>
            <h1 className="h1">Privacy policy</h1>
            <p className="caption">Last updated {UPDATED} · 4 min read</p>
          </header>

          <div className={s.body}>
            <p className={s.summary}>
              The short version: we use Google Analytics to count visits and run no advertising
              trackers. Beyond that, we only collect what you choose to send us, and we only use it to
              reply to you.
            </p>

            <h2>Who we are</h2>
            <p>
              {site.legalName} (&ldquo;we&rdquo;) is a software studio based
              in {site.location}. We are the controller of the personal data described here, under
              the Mauritius Data Protection Act 2017. You can reach us about anything in this policy
              at <a href={`mailto:${site.email}`}>{site.email}</a>.
            </p>

            <h2>What we collect</h2>
            <ul>
              <li>
                <strong>Enquiries.</strong> When you use the contact form or email us, we receive your
                name, email address, and anything you choose to include: company name, the service you
                need and your message.
              </li>
              <li>
                <strong>Technical logs.</strong> Our hosting provider keeps standard server logs, such
                as IP address, browser type and the pages requested, to keep the site running and
                secure. The contact form uses your IP address only briefly to limit repeated
                submissions; it is not stored with your enquiry.
              </li>
            </ul>
            <p>We do not collect special categories of personal data and we do not buy data about you.</p>

            <h2>Why we use it</h2>
            <p>
              We use your enquiry to reply to you and, if you ask, to prepare a proposal. The legal
              basis is your consent, which you give when you send the form, and the steps you ask us
              to take before entering into a contract. We never sell your data or use it for
              advertising, and we will not add you to a mailing list.
            </p>

            <h2>Who else sees it</h2>
            <p>
              Enquiries are delivered to our inbox by an email delivery provider. A copy is posted to a
              private channel on Discord, the messaging service our team uses, which only the
              founders can see. The site is served by a hosting provider. These processors handle data only on our instructions and
              may store it outside Mauritius. Where they do, we rely on safeguards that the Data
              Protection Act 2017 allows, such as contractual commitments.
            </p>

            <h2>How long we keep it</h2>
            <p>
              We keep enquiries for up to 24 months after our last contact so we can follow up on a
              conversation. If you become a client, project correspondence is kept for as long as the
              law requires for business records. You can ask us to delete your enquiry sooner.
            </p>

            <h2>Your rights</h2>
            <p>Under the Data Protection Act 2017 you can ask us to:</p>
            <ul>
              <li>give you a copy of the personal data we hold about you</li>
              <li>correct data that is wrong or incomplete</li>
              <li>delete your data</li>
              <li>stop or restrict using your data, or withdraw your consent at any time</li>
            </ul>
            <p>
              Email <a href={`mailto:${site.email}`}>{site.email}</a> and we will respond within one
              month. If you are not satisfied, you can complain to the Data Protection Office of
              Mauritius.
            </p>

            <h2>Visit statistics</h2>
            <p>
              We use Google Analytics to see how many people visit, which pages they read and roughly
              where they come from. Google processes this data for us and may transfer it outside
              Mauritius. We do not use it for advertising. You can block it with a browser extension
              or Google&rsquo;s opt-out add-on at{" "}
              <a href="https://tools.google.com/dlpage/gaoptout">tools.google.com/dlpage/gaoptout</a>.
            </p>

            <h2>Cookies</h2>
            <p>
              The only cookies this website sets are Google Analytics&rsquo; <code>_ga</code> and{" "}
              <code>_ga_*</code>, which last up to two years. You can delete or block them in your
              browser settings without affecting how the site works.
            </p>

            <h2>Changes</h2>
            <p>
              If we change how we handle personal data, we will update this page and the date at the
              top.
            </p>
          </div>
        </div>
      </article>
    </>
  );
}
