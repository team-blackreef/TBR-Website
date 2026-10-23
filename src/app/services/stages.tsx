import type { services } from "@/lib/site";
import { DeviceWidget } from "@/components/widgets/services/DeviceWidget";
import { NotifyWidget } from "@/components/widgets/services/NotifyWidget";
import { RolesWidget } from "@/components/widgets/services/RolesWidget";
import { CompareWidget } from "@/components/widgets/services/CompareWidget";
import { BackupWidget } from "@/components/widgets/services/BackupWidget";
import { UptimeWidget } from "@/components/widgets/services/UptimeWidget";

// A photo of the work and a demo to try, per service.
export const stages: Record<(typeof services)[number]["id"], { photo: string; alt: string; caption: string; demo: React.ReactNode }> = {
  websites: {
    photo: "/media/services/websites.webp",
    alt: "A man working on a laptop at a wooden desk by a window",
    caption: "One site, built once, that works on every screen your customers use.",
    demo: <DeviceWidget />,
  },
  apps: {
    photo: "/media/services/apps.webp",
    alt: "Close-up of app icons on a smartphone home screen",
    caption: "Notifications that bring customers back, straight to the right screen.",
    demo: <NotifyWidget />,
  },
  software: {
    photo: "/media/services/software.webp",
    alt: "A team working together around laptops and notebooks",
    caption: "Everyone sees what they need, and every approval is on record.",
    demo: <RolesWidget />,
  },
  design: {
    photo: "/media/services/design.webp",
    alt: "Hand-drawn app wireframes in a notebook next to a phone",
    caption: "From a sketch on paper to a screen your developers can build.",
    demo: <CompareWidget />,
  },
  security: {
    photo: "/media/services/security.webp",
    alt: "A woman checking a tablet in a corridor of server racks",
    caption: "When something gets through, a tested backup is what saves the day.",
    demo: <BackupWidget />,
  },
  care: {
    photo: "/media/services/care.webp",
    alt: "Code on a laptop screen in a bright office",
    caption: "We watch it around the clock, fix it fast, and tell you what happened.",
    demo: <UptimeWidget />,
  },
};
