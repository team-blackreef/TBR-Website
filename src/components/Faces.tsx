import Image from "next/image";
import { avatarOf, team } from "@/lib/site";
import styles from "./Faces.module.css";

/** Small portraits of the founders, side by side and just touching. */
export function Faces({ slugs = ["kshitij", "oleg", "josh"], size = 36 }: { slugs?: string[]; size?: number }) {
  const people = slugs.map((s) => team.find((m) => m.slug === s)).filter((m) => m !== undefined);
  return (
    <span className={styles.faces} style={{ "--size": `${size}px` } as React.CSSProperties} aria-hidden="true">
      {people.map((m) => (
        <Image key={m.slug} src={avatarOf(m)} alt="" width={400} height={400} sizes={`${size}px`} />
      ))}
    </span>
  );
}
