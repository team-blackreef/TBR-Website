import { Fragment, type ElementType } from "react";

type Props = { as?: ElementType; className?: string; children: string; id?: string };

/** A heading whose words lift in from a mask when it scrolls into view. */
export function Rise({ as: Tag = "h2", className, children, id }: Props) {
  const words = children.split(" ");
  return (
    <Tag className={className} id={id} data-rise>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="rise-mask">
            <span data-rise-word>{w}</span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}


