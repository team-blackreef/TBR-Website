// A team member's contact card. The NFC business cards open this page.
// It is kept out of search results: it exists to be tapped, not found.

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { avatarOf, site, team } from "@/lib/site";
import { contactIcons, icons, labels } from "@/components/SocialIcons";
import s from "./card.module.css";

const find = (slug: string) => team.find((m) => m.slug === slug);

export function generateStaticParams() {
  return team.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: PageProps<"/team/[slug]">): Promise<Metadata> {
  const m = find((await params).slug);
  if (!m) return {};
  const name = m.fullName ?? m.name;
  const title = `${name}, ${m.role}`;
  const description = `Contact card for ${name}, ${m.role} at ${site.name}. Save it straight to your phone.`;
  const path = `/team/${m.slug}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    robots: { index: false, follow: true },
    openGraph: {
      type: "profile",
      siteName: site.name,
      url: path,
      title: `${title} | ${site.name}`,
      description,
      images: [{ url: m.photo, width: 800, height: 1000, alt: name }],
    },
    twitter: { card: "summary", title: `${title} | ${site.name}`, description, images: [m.photo] },
  };
}

function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {children}
    </svg>
  );
}

export default async function TeamCardPage({ params }: PageProps<"/team/[slug]">) {
  const m = find((await params).slug);
  if (!m) notFound();
  const name = m.fullName ?? m.name;
  const email = m.email ?? site.email;
  const socials = (Object.keys(labels) as (keyof typeof labels)[])
    .map((k) => ({ k, href: m[k] }))
    .filter((l): l is { k: keyof typeof labels; href: string } => Boolean(l.href));

  return (
    <section className={s.page} data-tone="light" aria-labelledby="card-name">
      <div className={`container ${s.wrap}`}>
        <div className={m.animatedCard ? `${s.card} ${s.animated}` : s.card}>
          <div className={s.portrait}>
            {m.animatedCard && (
              <>
                <span className={s.halo} aria-hidden="true" />
                <span className={s.ripple} aria-hidden="true" />
                <span className={s.ripple} aria-hidden="true" />
                <span className={s.orbit} aria-hidden="true" />
              </>
            )}
            <Image
              className={s.photo}
              src={avatarOf(m)}
              alt={`${name}, ${m.role} of ${site.name}`}
              width={400}
              height={400}
              sizes="168px"
              preload
            />
          </div>
          <h1 id="card-name" className={`display ${s.name}`}>
            {name}
          </h1>
          <p className={s.role}>
            {m.role}
            <br />
            {site.name}
          </p>

          {/* A plain link, not next/link and no download attribute: iPhone
              Safari only opens the "Create New Contact" sheet for a normal
              navigation to a text/vcard response. */}
          <a href={`/team/${m.slug}/contact.vcf`} className={`btn btn-solid ${s.save}`} type="text/vcard">
            <Icon>
              <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-3.3 0-8 1.66-8 5v1h10.1a6 6 0 0 1-.1-1c0-1.98.96-3.73 2.44-4.82A15 15 0 0 0 12 14zm6 0h-2v3h-3v2h3v3h2v-3h3v-2h-3z" />
            </Icon>
            Save contact
          </a>
          <p className={s.hint}>
            iPhone: tap Create New Contact. Android: open the file once it downloads.
          </p>

          <ul className={s.rows}>
            <li>
              <a href={`mailto:${email}`}>
                <Icon>{contactIcons.email}</Icon>
                {email}
              </a>
            </li>
            {m.phone && (
              <li>
                <a href={`tel:${m.phone.replace(/[^\d+]/g, "")}`}>
                  <Icon>{contactIcons.phone}</Icon>
                  {m.phone}
                </a>
              </li>
            )}
            {socials.map(({ k, href }) => (
              <li key={k}>
                <a href={href} target="_blank" rel="noopener noreferrer">
                  <Icon>{icons[k]}</Icon>
                  {k === "website" ? new URL(href).hostname.replace(/^www\./, "") : labels[k]}
                </a>
              </li>
            ))}
            <li>
              <Link href="/">
                <Icon>{icons.website}</Icon>
                {new URL(site.url).hostname.replace(/^www\./, "")}
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
