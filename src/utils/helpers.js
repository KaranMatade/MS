export function getSanitizedGuestName() {
  if (typeof window === "undefined") return "";
  const params = new URLSearchParams(window.location.search);
  return (params.get("guest") || "").trim().slice(0, 70);
}

export async function copyTextSafely(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function buildGoogleCalendarUrl(config) {
  const calTitle = `Wedding of ${config.groomName} & ${config.brideName}`;
  const calDetails = `Dawat-e-Nikah of ${config.groomName} & ${config.brideName}. ${config.receptionLine}. Your presence and blessings will make this occasion even more special.`;
  const url = new URL("https://calendar.google.com/calendar/render");
  url.searchParams.set("action", "TEMPLATE");
  url.searchParams.set("text", calTitle);
  url.searchParams.set("dates", "20261227/20261228");
  url.searchParams.set("details", calDetails);
  url.searchParams.set("location", config.venueAddress);
  return url.toString();
}

// RFC 5545 requires escaped TEXT fields and folds at 75 octets, counting the
// leading space of a continuation line. Keep UTF-8 characters intact.
function icsText(field, value) {
  const escaped = value.replace(/[\\,;]/g, "\\$&").replace(/\r\n?|\n/g, "\\n");
  const encoder = new TextEncoder();
  let line = field + ":";
  let length = line.length;
  for (const char of escaped) {
    const bytes = encoder.encode(char).length;
    if (length + bytes > 75) {
      line += "\r\n ";
      length = 1;
    }
    line += char;
    length += bytes;
  }
  return line;
}

export function downloadIcsFile(config) {
  const calTitle = `Wedding of ${config.groomName} & ${config.brideName}`;
  const calDetails = `Dawat-e-Nikah of ${config.groomName} & ${config.brideName}. ${config.receptionLine}. Your presence and blessings will make this occasion even more special.`;
  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Dawat-e-Nikah//Miraj & Shahnaz//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:miraj-shahnaz-20261227@nikah-patrika",
    "DTSTAMP:20260101T000000Z",
    "DTSTART;VALUE=DATE:20261227",
    "DTEND;VALUE=DATE:20261228",
    icsText("SUMMARY", calTitle),
    icsText("DESCRIPTION", calDetails),
    icsText("LOCATION", config.venueAddress),
    "END:VEVENT",
    "END:VCALENDAR",
    ""
  ].join("\r\n");

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "Miraj-Shahnaz-Nikah-27Dec2026.ics";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function buildWhatsAppHref(number, text) {
  const digits = (number || "").replace(/[^\d]/g, "");
  const base = digits ? `https://wa.me/${digits}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(text)}`;
}

export function buildGuestInviteUrl(guestName) {
  const url = new URL(window.location.href);
  url.hash = "";
  url.searchParams.delete("open");
  if (guestName) {
    url.searchParams.set("guest", guestName);
  } else {
    url.searchParams.delete("guest");
  }
  return url.toString();
}

