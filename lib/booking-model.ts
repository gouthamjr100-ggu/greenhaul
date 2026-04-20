export const loadSizes = [
  { value: "small", label: "Small", note: "Boxes or loose bags", premiumCents: 0 },
  {
    value: "medium",
    label: "Medium",
    note: "One room or appliances",
    premiumCents: 1800,
  },
  {
    value: "large",
    label: "Large",
    note: "Furniture-heavy move",
    premiumCents: 3600,
  },
] as const;

export const timingOptions = [
  {
    value: "now",
    label: "Now",
    note: "Dispatch in next 15 minutes",
    premiumCents: 2200,
  },
  {
    value: "today",
    label: "Today",
    note: "2-hour delivery window",
    premiumCents: 1200,
  },
  {
    value: "tomorrow",
    label: "Tomorrow",
    note: "Cheapest scheduled option",
    premiumCents: 0,
  },
] as const;

export type LoadSize = (typeof loadSizes)[number]["value"];
export type TimingOption = (typeof timingOptions)[number]["value"];

export type BookingFormInput = {
  pickupAddress: string;
  dropoffAddress: string;
  loadSize: LoadSize;
  loadingHelp: boolean;
  timing: TimingOption;
  notes: string;
};

export type BookingRecord = BookingFormInput & {
  id: string;
  status: "submitted" | "assigned" | "in_progress" | "delivered";
  estimatedPriceCents: number;
  createdAt: string;
};

const BASE_FARE_CENTS = 5800;
const LOADING_HELP_CENTS = 2000;

export function getLoadSizeMeta(loadSize: LoadSize) {
  return loadSizes.find((option) => option.value === loadSize) ?? loadSizes[1];
}

export function getTimingMeta(timing: TimingOption) {
  return timingOptions.find((option) => option.value === timing) ?? timingOptions[1];
}

export function getBookingEstimate(input: BookingFormInput) {
  const sizePremium = getLoadSizeMeta(input.loadSize).premiumCents;
  const timingPremium = getTimingMeta(input.timing).premiumCents;
  const loadingHelpPremium = input.loadingHelp ? LOADING_HELP_CENTS : 0;

  return BASE_FARE_CENTS + sizePremium + timingPremium + loadingHelpPremium;
}

export function formatCents(amountCents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amountCents / 100);
}
