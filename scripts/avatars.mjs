// Makes the square head-and-shoulders crops in public/team/avatar from the
// portraits in public/team/color. The site shows them wherever a founder
// appears in a circle. Run `node scripts/avatars.mjs` after adding or changing
// a portrait, once its head is measured below.
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

// Where each head sits in its 800 x 1000 portrait, in pixels: the top of the
// hair, the chin, and the line down the middle of the face.
const heads = {
  "kshitij.webp": { top: 50, chin: 490, mid: 440 },
  "oleg-3.webp": { top: 60, chin: 390, mid: 465 },
  "dhruv.webp": { top: 80, chin: 420, mid: 410 },
  "caellum.webp": { top: 40, chin: 480, mid: 392 },
  "josh.webp": { top: 160, chin: 450, mid: 392 },
};

const SIZE = 400; // px, enough for the largest circle on a 3x screen
const SCALE = 2.2; // crop side as a multiple of head height
const HEADROOM = 0.15; // space above the hair, as a share of the crop

await mkdir("public/team/avatar", { recursive: true });

for (const [file, h] of Object.entries(heads)) {
  const src = sharp(`public/team/color/${file}`);
  const { width, height } = await src.metadata();
  const side = Math.round((h.chin - h.top) * SCALE);
  const left = Math.round(h.mid - side / 2);
  const top = Math.round(h.top - side * HEADROOM);

  // Where the crop runs past the photo, repeat its edge pixels (plain
  // backdrop above the head) rather than squash the face.
  const pad = {
    top: Math.max(0, -top),
    left: Math.max(0, -left),
    right: Math.max(0, left + side - width),
    bottom: Math.max(0, top + side - height),
  };

  // Two passes: sharp would otherwise crop before it pads.
  const padded = await src.extend({ ...pad, extendWith: "copy" }).toBuffer();
  await sharp(padded)
    .extract({ left: left + pad.left, top: top + pad.top, width: side, height: side })
    .resize(SIZE, SIZE)
    .webp({ quality: 86 })
    .toFile(`public/team/avatar/${file}`);
  console.log(file, `${side}px crop`, pad);
}
