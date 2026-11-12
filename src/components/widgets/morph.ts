import { addTransitionType, startTransition } from "react";

// Morphs between widget views, using React's <ViewTransition> and the browser's
// View Transitions API. A state change wrapped in morph() is tagged with the
// "widget-morph" type; boundaries below animate only for that type, so page
// navigation never sets them off. Browsers without view transitions just
// switch instantly.

export const MORPH = "widget-morph";

/** Run a state change as a morph between the old view and the new one. */
export function morph(update: () => void) {
  startTransition(() => {
    addTransitionType(MORPH);
    update();
  });
}

/** Moves and resizes as a whole: frames, images, buttons. See globals.css. */
export const asMorph = { [MORPH]: "morph", default: "none" };

/** Moves and resizes while its text keeps its own size: blocks of copy. */
export const asReflow = { [MORPH]: "reflow", default: "none" };

/** Fades in or out. */
export const asFade = { [MORPH]: "fade", default: "none" };

/** A view transition name that is valid CSS, from a React id. */
export const vtName = (...parts: (string | number)[]) => parts.join("-").replace(/[^a-zA-Z0-9_-]/g, "");
