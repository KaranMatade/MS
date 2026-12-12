/**
 * Central configuration for Miraj Sharif & Shahnaz Shaikh's Dawat-e-Nikah.
 * Unprinted timings and phone numbers remain blank so no unverified details are fabricated.
 */
export const WEDDING_CONFIG = {
  groomName: "Miraj Sharif",
  brideName: "Shahnaz Shaikh",
  eventDateISO: "2026-12-27T00:00:00+05:30",
  dateLabel: "Sunday, 27 December 2026",
  venueName: "S.M. Marriage Lodge",
  venueAddress: "S.M. Marriage Lodge, Puinan, Hooghly, W.B.",
  receptionLine: "Reception to Follow : Our Residency",
  nikahTime: "",      // Optional, e.g. "12:30 PM"
  receptionTime: "",  // Optional, e.g. "7:30 PM"
  whatsappNumber: ""  // Optional digits with country code, e.g. "9198XXXXXXXX"
};

export const STORAGE_KEY = "miraj_shahnaz_duas_v1";

export const DEFAULT_DUAS = [
  {
    id: "seed-1",
    name: "Friends from Hooghly",
    attendance: "Joyfully Attending",
    guestCount: "2",
    note: "Barakallahu lakuma! Wishing Miraj & Shahnaz a lifetime of peace, Barakah, and togetherness.",
    createdAt: "Sample Blessing"
  },
  {
    id: "seed-2",
    name: "Well-Wishers",
    attendance: "Sending Duas from Afar",
    guestCount: "1",
    note: "May Allah fill your new home with mercy, laughter, and endless blessings. Warmest congratulations!",
    createdAt: "Sample Blessing"
  }
];

// December 2026 calendar constants (Dec 1, 2026 = Tuesday, 31 days)
export const DEC_2026 = {
  firstWeekday: 2, // 0=Sun, 1=Mon, 2=Tue
  totalDays: 31,
  weddingDay: 27
};
