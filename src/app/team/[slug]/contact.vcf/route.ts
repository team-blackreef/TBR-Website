// The contact file behind "Save contact" on /team/<slug>.
//
// iPhone: Safari sees text/vcard and opens the contact straight in a
// "Create New Contact" sheet. Android: Chrome downloads the file and opening
// it hands it to the contacts app. "inline" (not "attachment") matters for
// iPhone, which would otherwise drop the file into Downloads instead.

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import { team } from "@/lib/site";
import { buildVcard, vcardFilename } from "@/lib/vcard";

export function generateStaticParams() {
  return team.map((m) => ({ slug: m.slug }));
}

// Cached so each card is built once at build time, not on every tap.
async function getCard(slug: Promise<string>) {
  "use cache";
  cacheLife("max");
  const id = await slug;
  const m = team.find((t) => t.slug === id);
  if (!m) return null;
  // Square JPEG made from the About portrait. WebP is not used because some
  // Android contacts apps cannot show it. A missing photo is not fatal.
  const photo = await readFile(join(process.cwd(), "public", "team", "card", `${m.slug}.jpg`)).catch(() => undefined);
  return { body: buildVcard(m, photo), filename: vcardFilename(m) };
}

export async function GET(_req: Request, { params }: RouteContext<"/team/[slug]/contact.vcf">) {
  const card = await getCard(params.then((p) => p.slug));
  if (!card) return new Response("Not found", { status: 404 });

  return new Response(card.body, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `inline; filename="${card.filename}"`,
    },
  });
}
