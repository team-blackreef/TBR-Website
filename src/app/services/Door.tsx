import s from "./Door.module.css";

/**
 * A hairline door standing in the dark. On load it swings open towards you and
 * the light from the room behind it falls across the floor. Pure CSS: with
 * reduced motion it is simply shown open.
 */
export function Door({ className }: { className?: string }) {
  return (
    <div className={className ? `${s.scene} ${className}` : s.scene} aria-hidden="true">
      <div className={s.rig}>
        <span className={s.base} />
        <div className={s.floor}>
          <span className={s.beam} />
        </div>
        <div className={s.doorway}>
          <span className={s.light} />
          <span className={s.casing} />
          <div className={s.leaf}>
            <span className={s.panel} />
            <span className={s.panel} />
            <span className={s.knob} />
          </div>
        </div>
      </div>
    </div>
  );
}
