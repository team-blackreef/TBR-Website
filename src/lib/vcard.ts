// Builds the .vcf contact file served at /team/<slug>/contact.vcf.
//
// vCard 3.0 is used because it is the version both iPhone Contacts and
// Android's contacts apps (Google Contacts, Samsung Contacts) import reliably;
// 4.0 is still patchy on Android. The spec (RFC 2426) requires CRLF line
// endings and lines folded at 75 bytes, and the photo embedded as base64 JPEG.

import { site, type Member } from "@/lib/site";

// Commas, semicolons and backslashes are separators in vCard text values.
const esc = (v: string) => v.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");

// Fold a line to 75 bytes: continuation lines start with a single space.
// Splits on character boundaries so multi-byte UTF-8 characters stay whole.
function fold(line: string): string {
  const out: string[] = [];
  let cur = "";
  let bytes = 0;
  for (const ch of line) {
    const n = Buffer.byteLength(ch);
    const limit = out.length === 0 ? 75 : 74; // the leading space counts
    if (bytes + n > limit) {
      out.push(cur);
      cur = "";
      bytes = 0;
    }
    cur += ch;
    bytes += n;
  }
  out.push(cur);
  return out.join("\r\n ");
}

export function vcardFilename(m: Member) {
  return `${(m.fullName ?? m.name).toLowerCase().replace(/[^a-z0-9]+/g, "-")}.vcf`;
}

export function buildVcard(m: Member, photo?: Buffer): string {
  const full = m.fullName ?? m.name;
  const parts = full.split(" ");
  const family = parts.length > 1 ? parts.pop()! : "";
  const given = parts.join(" ");

  // "itemN." groups let iPhone show a label (LinkedIn) next to each link;
  // Android ignores the label and lists them as websites.
  const links: [label: string, url: string][] = [
    ["Team BlackReef", site.url],
    ...(m.linkedin ? [["LinkedIn", m.linkedin] as [string, string]] : []),
    ...(m.website ? [["Website", m.website] as [string, string]] : []),
    ...(m.github ? [["GitHub", m.github] as [string, string]] : []),
    ...(m.instagram ? [["Instagram", m.instagram] as [string, string]] : []),
  ];

  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${esc(family)};${esc(given)};;;`,
    `FN:${esc(full)}`,
    `ORG:${esc(site.name)}`,
    `TITLE:${esc(m.role)}`,
    `EMAIL;TYPE=INTERNET,WORK,PREF:${m.email ?? site.email}`,
    ...(m.phone ? [`TEL;TYPE=CELL,VOICE:${m.phone}`] : []),
    ...links.flatMap(([label, url], i) => [`item${i + 1}.URL:${url}`, `item${i + 1}.X-ABLabel:${esc(label)}`]),
    `ADR;TYPE=WORK:;;;;;;${esc(site.location)}`,
    ...(photo ? [`PHOTO;ENCODING=b;TYPE=JPEG:${photo.toString("base64")}`] : []),
    "END:VCARD",
  ];

  return lines.map(fold).join("\r\n") + "\r\n";
}
