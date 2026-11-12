import Image from "next/image";
import Link from "next/link";
import { avatarOf, team } from "@/lib/site";
import { Ph, type PhosphorName } from "./Phosphor";
import s from "./ServiceCards.module.css";

// The six service cards on Home, as designed in Framer: a still product
// screen on top that runs off the card's right edge, then the service.

type Card = { id: string; name: string; icon: PhosphorName; text: string; ui: React.ReactNode };

const face = (slug: string) => {
  const m = team.find((t) => t.slug === slug);
  return m ? avatarOf(m) : "";
};

function Chip({ children, strong }: { children: React.ReactNode; strong?: boolean }) {
  return <span className={strong ? `${s.chip} ${s.chipStrong}` : s.chip}>{children}</span>;
}

function Key({ children }: { children: React.ReactNode }) {
  return <span className={s.key}>{children}</span>;
}

function Websites() {
  return (
    <div className={s.ui} data-appear>
      <div className={`${s.panel} ${s.dashboard}`}>
        <div className={s.row}>
          <span className={`${s.cap} ${s.muted} ${s.grow}`}>Site visitors</span>
          <Chip>
            <span className={`${s.cap} ${s.muted}`}>Last 30 days</span>
            <Ph name="CaretDown" size={12} className={s.muted} />
          </Chip>
        </div>
        <div className={`${s.row} ${s.rowGap10}`}>
          <span className="h3">12,480</span>
          <span className={s.change}>
            <Ph name="TrendUp" size={12} />
            <span className={s.cap}>18.2%</span>
          </span>
        </div>
        <div className={s.chart}>
          <svg viewBox="0 0 640 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <linearGradient id="visitors-fill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#F2C8A8" stopOpacity=".26" />
                <stop offset="1" stopColor="#F2C8A8" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path stroke="rgba(244,233,214,.12)" strokeDasharray="3 6" d="M0 2h640M0 100h640M0 198h640" />
            <path
              fill="url(#visitors-fill)"
              d="M0 166c23 0 23-8 46-8s23 4 45 4c23 0 23-16 46-16s23 6 46 6 23-14 46-14c22 0 22 4 45 4s23-18 46-18 23 6 46 6 23-20 45-20c23 0 23 6 46 6s23-24 46-24 23 8 46 8c22 0 22-20 45-20s23-14 46-16v136H0Z"
            />
            <path
              fill="none"
              stroke="#F2C8A8"
              strokeWidth="3"
              d="M0 166c23 0 23-8 46-8s23 4 45 4c23 0 23-16 46-16s23 6 46 6 23-14 46-14c22 0 22 4 45 4s23-18 46-18 23 6 46 6 23-20 45-20c23 0 23 6 46 6s23-24 46-24 23 8 46 8c22 0 22-20 45-20s23-14 46-16"
            />
          </svg>
          <span className={s.point} />
        </div>
        <div className={`${s.row} ${s.between}`}>
          <span className={`${s.cap} ${s.muted}`}>Sep 10</span>
          <span className={`${s.cap} ${s.muted}`}>Sep 25</span>
          <span className={`${s.cap} ${s.muted}`}>Oct 9</span>
        </div>
      </div>
    </div>
  );
}

function Note({ lead, rest, tail, time, fresh, gift }: { lead?: string; rest: string; tail?: string; time: string; fresh?: boolean; gift?: boolean }) {
  return (
    <div className={fresh ? `${s.note} ${s.noteFresh}` : s.note} data-appear={fresh ? "drop" : undefined}>
      {gift ? (
        <span className={s.noteIcon}>
          <Ph name="Gift" size={14} className={s.muted} />
        </span>
      ) : (
        <span className={s.noteAvatar} />
      )}
      <span className={s.noteBody}>
        <span className={s.line}>
          {lead ? <span className={s.cap}>{lead}</span> : null}
          <span className={`${s.cap} ${s.muted}`}>{rest}</span>
          {tail ? <span className={s.cap}>{tail}</span> : null}
        </span>
        <span className={`${s.cap} ${s.muted}`}>{time}</span>
      </span>
      {gift ? null : <span className={s.unread} />}
    </div>
  );
}

function Apps() {
  return (
    <div className={s.ui} data-appear>
      <div className={s.panel}>
        <div className={s.head}>
          <span className={s.cap}>Notifications</span>
          <span className={s.count}>3</span>
          <span className={s.grow} />
          <span className={`${s.cap} ${s.muted}`}>Mark all read</span>
        </div>
        <hr className={s.divider} />
        <Note lead="Corail Kitchen" rest="confirmed your table for" tail="Sat 19:30" time="2m" fresh />
        <hr className={s.divider} />
        <Note lead="Order 1042" rest="is out for" tail="delivery" time="18m" />
        <hr className={s.divider} />
        <Note rest="Your loyalty reward is ready" time="1h" gift />
      </div>
    </div>
  );
}

const members = [
  { name: "Anjali", photo: "/media/people/anjali.webp", role: "Owner" },
  { name: "Kevin", photo: "/media/people/kevin.webp", role: "Editor", open: true },
  { name: "Priya", photo: "/media/people/priya.webp", role: "Viewer" },
];

function Software() {
  return (
    <div className={`${s.ui} ${s.uiSoftware}`} data-appear>
      <div className={s.panel}>
        <div className={s.head}>
          <span className={`${s.cap} ${s.grow}`}>Team access</span>
          <Chip>
            <Ph name="Plus" size={12} />
            <span className={s.cap}>Invite</span>
          </Chip>
        </div>
        {members.map((m) => (
          <div key={m.name}>
            <hr className={s.divider} />
            <div className={m.open ? `${s.member} ${s.memberOpen}` : s.member}>
              <Image className={s.avatar} src={m.photo} alt="" width={28} height={28} />
              <span className={s.memberName}>
                <span className={s.cap}>{m.name}</span>
                <span className={`${s.cap} ${s.muted}`}>{m.name.toLowerCase()}@lagoonsupplies.mu</span>
              </span>
              <Chip strong={m.open}>
                <span className={m.open ? s.cap : `${s.cap} ${s.muted}`}>{m.role}</span>
                <Ph name="CaretDown" size={12} className={s.muted} />
              </Chip>
            </div>
          </div>
        ))}
      </div>
      <div className={`${s.panel} ${s.menu}`} data-appear="drop">
        <span className={s.option}>
          <span className={s.cap}>Admin</span>
        </span>
        <span className={`${s.option} ${s.optionOn}`}>
          <span className={s.cap}>Editor</span>
          <Ph name="Check" size={14} />
        </span>
        <span className={s.option}>
          <span className={s.cap}>Viewer</span>
        </span>
      </div>
    </div>
  );
}

function Design() {
  return (
    <div className={`${s.ui} ${s.uiDesign}`} data-appear>
      <div className={s.presence}>
        <span className={s.faces}>
          {["kshitij", "oleg", "josh"].map((slug) => (
            <Image key={slug} className={s.face} src={face(slug)} alt="" width={22} height={22} />
          ))}
        </span>
        <span className={`${s.cap} ${s.muted}`}>3 reviewing</span>
      </div>
      <div className={`${s.panel} ${s.thread}`}>
        <div className={s.message}>
          <Image className={s.face26} src={face("josh")} alt="" width={26} height={26} />
          <span className={s.messageBody}>
            <span className={s.meta}>
              <span className={s.cap}>Josh</span>
              <span className={`${s.cap} ${s.muted}`}>2m</span>
            </span>
            <span className={s.line}>
              <span className={s.cap}>Can the booking button sit higher on mobile?</span>
              <span className={`${s.cap} ${s.mention}`}>@Oleg</span>
            </span>
            <span className={s.reactions}>
              <Chip>
                <Ph name="ThumbsUp" size={13} className={s.muted} />
                <span className={`${s.cap} ${s.muted}`}>2</span>
              </Chip>
              <Chip>
                <Ph name="Smiley" size={13} className={s.muted} />
              </Chip>
            </span>
          </span>
        </div>
        <hr className={s.divider} />
        <div className={s.message} data-appear="rise">
          <Image className={s.face26} src={face("oleg")} alt="" width={26} height={26} />
          <span className={s.messageBody}>
            <span className={s.meta}>
              <span className={s.cap}>Oleg</span>
              <span className={`${s.cap} ${s.muted}`}>now</span>
            </span>
            <span className={s.line}>
              <span className={s.cap}>Moved it. Prototype updated.</span>
            </span>
          </span>
        </div>
        <div className={s.reply}>
          <span className={`${s.cap} ${s.muted} ${s.grow}`}>Reply…</span>
          <span className={s.typing}>
            <span />
            <span />
            <span />
          </span>
        </div>
      </div>
    </div>
  );
}

function Step({ label, text, children, last }: { label: string; text: string; children: React.ReactNode; last?: boolean }) {
  return (
    <div className={last ? `${s.panel} ${s.step} ${s.stepLast}` : `${s.panel} ${s.step}`}>
      <span className={s.stepIcon}>{children}</span>
      <span className={s.stepLabel}>
        <span className={`${s.cap} ${s.muted}`}>{label}</span>
        <span className={s.cap}>{text}</span>
      </span>
    </div>
  );
}

function Security() {
  return (
    <div className={`${s.ui} ${s.uiSecurity}`} data-appear>
      <Step label="When" text="A login fails five times">
        <Ph name="Lightning" size={15} />
      </Step>
      <span className={s.connector} />
      <Step label="Then" text="Lock the account">
        <Ph name="Lock" size={15} className={s.muted} />
      </Step>
      <span className={s.connector} />
      <Step label="Then" text="Alert the office manager" last>
        <svg viewBox="0 0 24 24" width={14} height={14} fill="#EA4335" aria-hidden="true">
          <path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457" />
        </svg>
      </Step>
    </div>
  );
}

const results: { icon: PhosphorName; text: string; kind: string; on?: boolean }[] = [
  { icon: "Database", text: "Nightly backup restored and tested", kind: "Backup", on: true },
  { icon: "ShieldCheck", text: "Security updates applied", kind: "Update" },
  { icon: "Bug", text: "Checkout bug fixed", kind: "Fix" },
];

function Care() {
  return (
    <div className={s.ui} data-appear>
      <div className={`${s.panel} ${s.search}`}>
        <div className={s.input}>
          <Ph name="MagnifyingGlass" size={16} className={s.muted} />
          <span className={`${s.row} ${s.grow} ${s.query}`}>
            <span className={s.cap}>This week</span>
            <span className={s.caret} />
          </span>
          <Key>⌘</Key>
          <Key>K</Key>
        </div>
        <hr className={s.divider} />
        <p className={`${s.cap} ${s.muted} ${s.group}`}>Results</p>
        <div className={s.results}>
          {results.map((r) => (
            <div key={r.text} className={r.on ? `${s.result} ${s.resultOn}` : s.result}>
              <Ph name={r.icon} size={15} className={r.on ? undefined : s.muted} />
              <span className={s.cap}>{r.text}</span>
              <span className={`${s.cap} ${s.muted} ${s.grow}`}>{r.kind}</span>
              {r.on ? <Key>↵</Key> : null}
            </div>
          ))}
        </div>
        <p className={`${s.cap} ${s.muted} ${s.group}`}>Actions</p>
        <div className={s.results}>
          <div className={s.result}>
            <Ph name="Plus" size={15} className={s.muted} />
            <span className={`${s.cap} ${s.grow}`}>Request an improvement</span>
            <Key>C</Key>
          </div>
        </div>
      </div>
    </div>
  );
}

const cards: Card[] = [
  { id: "websites", name: "Websites", icon: "Browser", text: "Fast, considered websites that make your business look as good as it is.", ui: <Websites /> },
  { id: "apps", name: "Mobile apps", icon: "DeviceMobile", text: "iOS and Android apps, designed for the hand and built to last.", ui: <Apps /> },
  { id: "software", name: "Custom software", icon: "Code", text: "Dashboards, portals and integrations that replace spreadsheets and busywork.", ui: <Software /> },
  { id: "design", name: "Product design", icon: "PenNib", text: "Research, UX and interface design, ready to build or hand to your team.", ui: <Design /> },
  { id: "security", name: "Cybersecurity", icon: "ShieldCheck", text: "Firewalls, access control and tested backups for your servers and data.", ui: <Security /> },
  { id: "care", name: "Care and support", icon: "Lifebuoy", text: "Hosting, updates and improvements after launch, so nothing goes stale.", ui: <Care /> },
];

/** The labels for the tabs the carousel shows on phones, one per card. */
export const serviceTabs = ["Websites", "Apps", "Software", "Design", "Security", "Care"] as const;

/** The six cards, ready to drop into the carousel. */
export function serviceCards() {
  return cards.map((c) => (
    <article key={c.id} className={s.card}>
      <div className={s.visual} aria-hidden="true">
        {c.ui}
        <span className={s.fade} />
      </div>
      <div className={s.text}>
        <h3 className={`h4 ${s.title}`}>
          <Ph name={c.icon} size={19} />
          <Link href={`/services/${c.id}`}>{c.name}</Link>
        </h3>
        <p className={`body2 ${s.muted}`}>{c.text}</p>
      </div>
    </article>
  ));
}
