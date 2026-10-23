"use client";

import { useState } from "react";
import { formatRs } from "@/lib/widgetData";
import { useMounted } from "../hooks";
import base from "../widgets.module.css";
import s from "./stage.module.css";

const roles = [
  { id: "owner", label: "Owner", limit: Infinity, seesCost: true },
  { id: "manager", label: "Manager", limit: 50000, seesCost: true },
  { id: "staff", label: "Staff", limit: 0, seesCost: false },
] as const;

const requests = [
  { id: "PO-311", item: "Printer toner × 12", cost: 18400 },
  { id: "PO-312", item: "Delivery van service", cost: 42500 },
  { id: "PO-313", item: "New point-of-sale tablets", cost: 96000 },
];

const now = () => new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

/** A purchase approvals tool: switch role to see what each person can see and do. */
export function RolesWidget() {
  const [roleId, setRoleId] = useState<(typeof roles)[number]["id"]>("manager");
  const [approved, setApproved] = useState<Record<string, string>>({});
  const [log, setLog] = useState<string[]>(["09:12 · Staff requested PO-313"]);
  const [used, setUsed] = useState(false);
  const mounted = useMounted();
  const role = roles.find((r) => r.id === roleId)!;

  const approve = (id: string) => {
    setUsed(true);
    setApproved((a) => ({ ...a, [id]: role.label }));
    setLog((l) => [`${now()} · ${role.label} approved ${id}`, ...l].slice(0, 4));
  };

  const reset = () => {
    setApproved({});
    setLog(["09:12 · Staff requested PO-313"]);
  };

  return (
    <div className={`${base.widget} ${s.card}`}>
      <div className={s.stack}>
        <p className={base.kicker}>Purchase approvals · signed in as</p>
        <div role="group" aria-label="Signed in as" className={s.chips}>
          {roles.map((r) => (
            <button
              key={r.id}
              type="button"
              className={base.chip}
              aria-pressed={r.id === roleId}
              onClick={() => {
                setRoleId(r.id);
                setUsed(true);
              }}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <table className={s.table}>
        <thead>
          <tr>
            <th scope="col">Request</th>
            <th scope="col">{role.seesCost ? "Cost" : ""}</th>
            <th scope="col">
              <span className="sr-only">Action</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {requests.map((r) => {
            const by = approved[r.id];
            const allowed = r.cost <= role.limit;
            return (
              <tr key={r.id}>
                <td>
                  <b>{r.id}</b>
                  <span>{r.item}</span>
                </td>
                <td className={s.num}>{role.seesCost ? formatRs(r.cost) : <span className={s.hidden}>Hidden</span>}</td>
                <td>
                  {by ? (
                    <span className={s.badge}>Approved</span>
                  ) : allowed ? (
                    <button type="button" className={base.ghost} onClick={() => approve(r.id)}>
                      Approve
                    </button>
                  ) : (
                    <span className={s.locked}>{role.id === "staff" ? "View only" : "Needs owner"}</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className={s.audit}>
        <p className={base.kicker}>Audit trail</p>
        <ol aria-live="polite">
          {log.map((l, i) => (
            <li key={l + i}>{l}</li>
          ))}
        </ol>
        {Object.keys(approved).length > 0 && (
          <button type="button" className={base.link} onClick={reset}>
            Reset
          </button>
        )}
      </div>

      {mounted && (
        <span className={base.hint} data-used={used || undefined} aria-hidden="true">
          Try it
        </span>
      )}
    </div>
  );
}
