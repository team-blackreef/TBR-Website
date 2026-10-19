// Dummy data for the interactive service widgets. Nothing here is stored or sent anywhere.

export const menu = [
  { name: "Octopus curry", note: "Rodrigues style, with rice", price: 650 },
  { name: "Grilled red snapper", note: "Lemon butter, creole salad", price: 890 },
  { name: "Palm heart salad", note: "Citrus, chilli, toasted coconut", price: 420 },
  { name: "Mango and vanilla tart", note: "Baked to order", price: 310 },
] as const;

export const hours = [
  { days: "Tuesday to Friday", time: "12:00 to 22:00" },
  { days: "Saturday and Sunday", time: "11:30 to 23:00" },
  { days: "Monday", time: "Closed" },
] as const;

export const address = "12 Rue du Lagon, Grand Baie";
export const timeSlots = ["18:30", "19:00", "19:30", "20:00", "20:30", "21:00"] as const;

export const orderSteps = [
  { label: "Confirmed", detail: "The kitchen has your order", eta: "24 min" },
  { label: "Prepared", detail: "Packed and ready for the rider", eta: "18 min" },
  { label: "Out for delivery", detail: "Your rider is on the way", eta: "6 min" },
  { label: "Delivered", detail: "Enjoy your meal", eta: "Arrived" },
] as const;

export type InvoiceState = "paid" | "due" | "late";

export type Invoice = { id: string; client: string; amount: number; state: InvoiceState };

export const invoices: Invoice[] = [
  { id: "INV-2041", client: "Lagoon Supplies", amount: 48200, state: "paid" },
  { id: "INV-2042", client: "Port Louis Print", amount: 12950, state: "due" },
  { id: "INV-2043", client: "Moka Logistics", amount: 7400, state: "late" },
  { id: "INV-2044", client: "Blue Bay Dive", amount: 21300, state: "paid" },
  { id: "INV-2045", client: "Coral Bakery", amount: 9800, state: "due" },
];

export const stateLabel: Record<InvoiceState, string> = { paid: "Paid", due: "Due", late: "Overdue" };

export const formatRs = (n: number) => `Rs ${Math.round(n).toLocaleString("en-US")}`;
