export interface TimeWindow {
  startMinutes: number;
  endMinutes: number;
}

export interface BookedInterval {
  startUtc: Date;
  endUtc: Date;
}

export interface SlotGenerationOptions {
  dateIso: string;
  timezoneOffsetMinutes: number;
  windows: TimeWindow[];
  durationMinutes: number;
  bufferBeforeMinutes: number;
  bufferAfterMinutes: number;
  minNoticeMinutes: number;
  nowUtc: Date;
  bookedIntervals: BookedInterval[];
  isBlockedDate?: boolean;
}

export interface AvailableSlot {
  startUtc: string;
  endUtc: string;
}

export function generateAvailableSlots(options: SlotGenerationOptions): AvailableSlot[] {
  if (options.isBlockedDate || options.windows.length === 0) return [];

  const [yearStr, monthStr, dayStr] = options.dateIso.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  if (!year || !month || !day) return [];

  const businessMidnightUtcMs =
    Date.UTC(year, month - 1, day, 0, 0, 0) - options.timezoneOffsetMinutes * 60_000;
  const earliestAllowedMs = options.nowUtc.getTime() + options.minNoticeMinutes * 60_000;
  const stepMs = (options.durationMinutes + options.bufferAfterMinutes) * 60_000;
  const durationMs = options.durationMinutes * 60_000;
  const bufferBeforeMs = options.bufferBeforeMinutes * 60_000;
  const bufferAfterMs = options.bufferAfterMinutes * 60_000;

  const slots: AvailableSlot[] = [];

  for (const window of options.windows) {
    let cursorMs = businessMidnightUtcMs + window.startMinutes * 60_000;
    const windowEndMs = businessMidnightUtcMs + window.endMinutes * 60_000;

    while (cursorMs + durationMs <= windowEndMs) {
      const slotStartMs = cursorMs;
      const slotEndMs = cursorMs + durationMs;

      if (slotStartMs >= earliestAllowedMs) {
        const guardedStart = slotStartMs - bufferBeforeMs;
        const guardedEnd = slotEndMs + bufferAfterMs;

        const overlaps = options.bookedIntervals.some((existing) => {
          const exStart = existing.startUtc.getTime();
          const exEnd = existing.endUtc.getTime();
          return guardedStart < exEnd && guardedEnd > exStart;
        });

        if (!overlaps) {
          slots.push({
            startUtc: new Date(slotStartMs).toISOString(),
            endUtc: new Date(slotEndMs).toISOString(),
          });
        }
      }

      cursorMs += Math.max(stepMs, 15 * 60_000);
    }
  }

  return slots;
}

export function buildAtomicSlotBuckets(
  startUtc: Date,
  endUtc: Date,
  bufferBeforeMinutes = 0,
  bufferAfterMinutes = 0
): Date[] {
  const bucketMs = 15 * 60_000;
  const guardedStart = startUtc.getTime() - bufferBeforeMinutes * 60_000;
  const guardedEnd = endUtc.getTime() + bufferAfterMinutes * 60_000;
  const firstBucket = Math.floor(guardedStart / bucketMs) * bucketMs;

  const buckets: Date[] = [];
  for (let t = firstBucket; t < guardedEnd; t += bucketMs) {
    buckets.push(new Date(t));
  }
  return buckets;
}
