export interface CalendarMilestoneEvent {
  title: string;
  dateText: string;
  isoStart?: string; // YYYY-MM-DD or YYYYMMDD
  isoEnd?: string;   // YYYY-MM-DD or YYYYMMDD (exclusive for all-day ICS)
  description?: string;
  location?: string;
  url?: string;
}

const MONTH_MAP: Record<string, number> = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function addDaysToYmd(year: number, month: number, day: number, days: number): string {
  const dt = new Date(Date.UTC(year, month - 1, day + days));
  return `${dt.getUTCFullYear()}${pad2(dt.getUTCMonth() + 1)}${pad2(dt.getUTCDate())}`;
}

/**
 * Parses human milestone strings like "April 08, 2027" or "October 6–10, 2027"
 * into { startYmd: "20270408", endExclusiveYmd: "20270409" }.
 */
export function parseDateRangeToYmd(
  dateText: string,
  isoStart?: string,
  isoEnd?: string
): { startYmd: string; endExclusiveYmd: string } | null {
  if (isoStart) {
    const clean = isoStart.replace(/[^0-9]/g, "").slice(0, 8);
    if (clean.length === 8) {
      const y = Number(clean.slice(0, 4));
      const m = Number(clean.slice(4, 6));
      const d = Number(clean.slice(6, 8));
      if (isoEnd) {
        const cleanEnd = isoEnd.replace(/[^0-9]/g, "").slice(0, 8);
        if (cleanEnd.length === 8) {
          return { startYmd: clean, endExclusiveYmd: cleanEnd };
        }
      }
      return { startYmd: clean, endExclusiveYmd: addDaysToYmd(y, m, d, 1) };
    }
  }

  const normalized = (dateText || "").trim();
  if (!normalized) return null;

  // Match "October 6–10, 2027" or "April 08, 2027"
  const rangeMatch = normalized.match(
    /([A-Za-z]+)\s+(\d{1,2})(?:\s*[–\-~to]+\s*(\d{1,2}))?,?\s*(\d{4})/i
  );
  if (rangeMatch) {
    const monthNum = MONTH_MAP[rangeMatch[1].toLowerCase()];
    const startDay = Number(rangeMatch[2]);
    const endDay = rangeMatch[3] ? Number(rangeMatch[3]) : startDay;
    const year = Number(rangeMatch[4]);
    if (monthNum && startDay >= 1 && startDay <= 31 && year >= 2020) {
      return {
        startYmd: `${year}${pad2(monthNum)}${pad2(startDay)}`,
        endExclusiveYmd: addDaysToYmd(year, monthNum, endDay, 1),
      };
    }
  }

  // Match ISO-like "2027-04-08"
  const isoMatch = normalized.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const y = Number(isoMatch[1]);
    const m = Number(isoMatch[2]);
    const d = Number(isoMatch[3]);
    return {
      startYmd: `${y}${pad2(m)}${pad2(d)}`,
      endExclusiveYmd: addDaysToYmd(y, m, d, 1),
    };
  }

  return null;
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

export function buildIcsContent(events: CalendarMilestoneEvent[]): string {
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//IEEE SMC 2027//Conference Schedule//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:IEEE SMC 2027 Deadlines & Schedule",
  ];

  events.forEach((ev, index) => {
    const parsed = parseDateRangeToYmd(ev.dateText, ev.isoStart, ev.isoEnd);
    if (!parsed) return;
    const uid = `ieeesmc2027-${parsed.startYmd}-${index}@ieee-smc2027.org`;
    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${uid}`);
    lines.push(`DTSTAMP:${stamp}`);
    lines.push(`DTSTART;VALUE=DATE:${parsed.startYmd}`);
    lines.push(`DTEND;VALUE=DATE:${parsed.endExclusiveYmd}`);
    lines.push(`SUMMARY:${escapeIcsText(ev.title)}`);
    if (ev.description) {
      lines.push(`DESCRIPTION:${escapeIcsText(ev.description)}`);
    }
    if (ev.location) {
      lines.push(`LOCATION:${escapeIcsText(ev.location)}`);
    }
    if (ev.url) {
      lines.push(`URL:${ev.url}`);
    }
    lines.push("END:VEVENT");
  });

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

export function downloadIcsFile(
  events: CalendarMilestoneEvent[],
  filename = "ieee-smc-2027-deadlines.ics"
): void {
  if (typeof window === "undefined") return;
  const content = buildIcsContent(events);
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename.endsWith(".ics") ? filename : `${filename}.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function buildGoogleCalendarUrl(ev: CalendarMilestoneEvent): string {
  const parsed = parseDateRangeToYmd(ev.dateText, ev.isoStart, ev.isoEnd);
  const datesParam = parsed
    ? `${parsed.startYmd}/${parsed.endExclusiveYmd}`
    : "20271006/20271011";
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: ev.title,
    dates: datesParam,
    details:
      ev.description ||
      "IEEE SMC 2027 — IEEE International Conference on Systems, Man, and Cybernetics (Ho Chi Minh City, Vietnam).",
    location:
      ev.location ||
      "Sheraton Saigon Grand Opera Hotel, 88 Dong Khoi Street, District 1, Ho Chi Minh City, Vietnam",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
