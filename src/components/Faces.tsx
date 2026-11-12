import Image from "next/image";
import { team } from "@/lib/site";
import styles from "./Faces.module.css";

/** Small overlapping portraits of the founders. */
export function Faces({ slugs = ["kshitij", "oleg", "josh"], size = 36 }: { slugs?: string[]; size?: number }) {
  const people = slugs.map((s) => team.find((m) => m.slug === s)).filter((m) => m !== undefined);
  return (
    <span className={styles.faces} style={{ "--size": `${size}px` } as React.CSSProperties} aria-hidden="true">
      {people.map((m) => (
        <Image key={m.slug} src={m.photo} alt="" width={size * 2} height={size * 2} sizes={`${size}px`} />
      ))}
    </span>
  );
}
