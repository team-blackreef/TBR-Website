import type { services } from "@/lib/site";
import { DeviceWidget } from "@/components/widgets/services/DeviceWidget";
import { NotifyWidget } from "@/components/widgets/services/NotifyWidget";
import { RolesWidget } from "@/components/widgets/services/RolesWidget";
import { CompareWidget } from "@/components/widgets/services/CompareWidget";
import { BackupWidget } from "@/components/widgets/services/BackupWidget";
import { UptimeWidget } from "@/components/widgets/services/UptimeWidget";

// A demo to try, per service, and a line on what it shows.
export const stages: Record<(typeof services)[number]["id"], { caption: string; demo: React.ReactNode }> = {
  websites: {
    caption: "One site, built once, that works on every screen your customers use.",
    demo: <DeviceWidget />,
  },
  apps: {
    caption: "Notifications that bring customers back, straight to the right screen.",
    demo: <NotifyWidget />,
  },
  software: {
    caption: "Everyone sees what they need, and every approval is on record.",
    demo: <RolesWidget />,
  },
  design: {
    caption: "From a sketch on paper to a screen your developers can build.",
    demo: <CompareWidget />,
  },
  security: {
    caption: "When something gets through, a tested backup is what saves the day.",
    demo: <BackupWidget />,
  },
  care: {
    caption: "We watch it around the clock, fix it fast, and tell you what happened.",
    demo: <UptimeWidget />,
  },
};
