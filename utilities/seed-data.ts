/**
 * Synthetic device data for the static personal account. It is generated here, not copied from
 * anyone's real data, so it can live in this public repo and the tests know every number in
 * advance. Real device data is kept for checks that only a specific device's quirks can drive.
 *
 * The data set is one Tandem t:slim X2 upload: pump data, the Dexcom CGM readings the pump
 * records, and BG values entered on the pump. It covers 14 days, 2026-01-05 to 2026-01-18, in
 * America/New_York, a window with no daylight-saving change. Every day is the same.
 *
 * Why it looks like this (worked out from blip, viz and tideline on 2026-12-07):
 * - Basics covers the 14 days that end with the most recent datum, not with today, so data with
 *   fixed dates keeps working. The window is exactly those 14 days.
 * - Basics is the default view only when the newest datum comes from a device tagged
 *   `insulin-pump`; CGM-only data opens Trends. The upload is tagged insulin-pump and cgm.
 * - blip takes the pump's vocabulary from the upload's `deviceManufacturers`. Only Tandem offers
 *   the site-change sources "Cannula Fill" and "Tubing Fill".
 * - A site-change day shows "days since" only when there is an earlier change, and cannula and
 *   tubing fills follow different schedules here, so switching the source changes what is shown.
 * - The stats sidebar's BGM/CGM switch is disabled unless there is both CGM and fingerstick data.
 * - Stat percentages are shown as whole numbers with banker's rounding. The designed values sit
 *   well away from .5, so rounding can't move them.
 *
 * `TANDEM_SEED.expected` is worked out from the generated records using the rules viz uses, and
 * checked against the designed numbers, so specs assert against it instead of typed-in values.
 */

export const SEED_CLIENT_NAME = 'org.tidepool.webuitests.seed';

const MS_IN_MIN = 60_000;
const MS_IN_DAY = 24 * 60 * MS_IN_MIN;
const SAMPLE_INTERVAL = 5 * MS_IN_MIN;

const TIMEZONE = 'America/New_York';
/** Eastern Standard Time, in minutes. The window has no daylight-saving change. */
const TIMEZONE_OFFSET = -300;
const FIRST_DAY = '2026-01-05';
const DAYS = 14;

const DEVICE = {
  manufacturer: 'Tandem',
  model: '1002717', // t:slim X2
  serialNumber: '90000001',
};
const DEVICE_ID = `tandemCIQ${DEVICE.model}${DEVICE.serialNumber}`;

export type BgRange = 'veryLow' | 'low' | 'target' | 'high' | 'veryHigh';
type RangeValues = Record<BgRange, number>;

/** blip's default glucose ranges in mg/dL: very low < 54 <= low < 70 <= target <= 180 < high <= 250 < very high. */
export function classifyBg(value: number): BgRange {
  const rounded = Math.round(value);
  if (rounded < 54) return 'veryLow';
  if (rounded > 250) return 'veryHigh';
  if (rounded < 70) return 'low';
  if (rounded > 180) return 'high';
  return 'target';
}

/** Round half to even, as viz does for stat percentages. */
function bankersRound(value: number): number {
  const floor = Math.floor(value);
  const diff = value - floor;
  if (Math.abs(diff - 0.5) < 1e-9) return floor % 2 === 0 ? floor : floor + 1;
  return Math.round(value);
}

/** The time fields of a datum at `minutes` past local midnight on day `day` of the window. */
function at(day: number, minutes: number) {
  const localMs = Date.parse(`${FIRST_DAY}T00:00:00Z`) + day * MS_IN_DAY + minutes * MS_IN_MIN;
  return {
    time: new Date(localMs - TIMEZONE_OFFSET * MS_IN_MIN).toISOString(),
    deviceTime: new Date(localMs).toISOString().slice(0, 19),
    timezoneOffset: TIMEZONE_OFFSET,
  };
}

/** YYYY-MM-DD of day `day` of the window. */
const dateOf = (day: number) =>
  new Date(Date.parse(`${FIRST_DAY}T00:00:00Z`) + day * MS_IN_DAY).toISOString().slice(0, 10);

const hm = (hours: number, minutes = 0) => hours * 60 + minutes;

/**
 * One day of CGM as runs of 5-minute readings: [readings, first value, last value], with the
 * values in between on a straight line. Each run stays inside one range. Per day that is 3 very
 * low, 11 low, 202 in range, 58 high and 14 very high, 288 readings in all.
 */
const CGM_DAY: [number, number, number][] = [
  [36, 120, 100], // 00:00 overnight
  [6, 68, 56], //    03:00 drifting low
  [3, 52, 50], //    03:30 very low
  [5, 56, 68], //    03:45 recovering
  [22, 75, 110], //  04:10
  [24, 110, 105], // 06:00
  [9, 110, 175], //  08:00 after breakfast
  [12, 185, 240], // 08:45
  [12, 240, 190],
  [21, 175, 110], // 10:45
  [6, 110, 170], //  12:30 after lunch
  [8, 185, 230], //  13:00
  [8, 230, 185],
  [26, 175, 115], // 14:20
  [24, 115, 110], // 16:30
  [6, 115, 175], //  18:30 after dinner
  [9, 190, 245], //  19:00
  [7, 260, 290], //  19:45 very high
  [7, 290, 260],
  [9, 245, 190], //  20:55
  [28, 175, 120], // 21:40
];

/** CGM value of each 5-minute slot of the day. */
const cgmDay: number[] = CGM_DAY.flatMap(([count, from, to]) =>
  Array.from({ length: count }, (_, i) =>
    Math.round(count === 1 ? from : from + ((to - from) * i) / (count - 1)),
  ),
);

/**
 * When BG values are entered on the pump, by day. Each value is that of the CGM reading at that
 * time, so the Daily view looks consistent; the times are picked so the 50 readings come out
 * 1 very low, 3 low, 35 in range, 8 high and 3 very high. Each is entered 2 minutes after its CGM
 * reading: viz drops a fingerstick with the same value as a CGM reading less than a second away,
 * taking it for a copy of that reading (DPFR-272).
 */
const READING_TIMES: number[][] = [
  [hm(7, 45), hm(9, 30), hm(12, 15), hm(18, 15)],
  [hm(7, 45), hm(12, 15), hm(20, 30)],
  [hm(3, 10), hm(7, 45), hm(13, 30), hm(18, 15)],
  [hm(7, 45), hm(12, 15), hm(22, 30)],
  [hm(7, 45), hm(9, 30), hm(12, 15), hm(18, 15)],
  [hm(3, 35), hm(4, 0), hm(7, 45), hm(18, 15)],
  [hm(7, 45), hm(13, 30), hm(22, 30)],
  [hm(7, 45), hm(12, 15), hm(18, 15), hm(20, 30)],
  [hm(7, 45), hm(9, 30), hm(18, 15)],
  [hm(3, 10), hm(7, 45), hm(12, 15), hm(22, 30)],
  [hm(7, 45), hm(13, 30), hm(18, 15)],
  [hm(7, 45), hm(12, 15), hm(18, 15), hm(22, 30)],
  [hm(7, 45), hm(9, 30), hm(20, 30)],
  [hm(7, 45), hm(12, 15), hm(13, 30), hm(18, 15)],
];

const BASAL_RATE = 0.5; // U/h, all day: 12 U a day
const BOLUS_TIMES = [hm(7, 50), hm(12, 20), hm(18, 20)];
const BOLUS_UNITS = 6; // per meal: 18 U a day

/** Cannula fills every 2 days, tubing fills (with a cartridge change) every 3 days. */
const CANNULA_FILL_DAYS = [0, 2, 4, 6, 8, 10, 12];
const TUBING_FILL_DAYS = [1, 4, 7, 10, 13];

/** The numbers the data is designed to produce, as blip shows them. */
const DESIGN = {
  timeInRange: { veryLow: 1, low: 4, target: 70, high: 20, veryHigh: 5 },
  readingsInRange: { veryLow: 2, low: 6, target: 70, high: 16, veryHigh: 6 },
  insulinPerDay: { basal: 12, bolus: 18 },
  insulinPercent: { basal: 40, bolus: 60 },
  daysSince: { cannula: 2, tubing: 3 },
};

export interface SeedExpectations {
  timezone: string;
  /** First and last day of the data, YYYY-MM-DD, local time. */
  firstDay: string;
  lastDay: string;
  days: number;
  /** Percent of CGM time in each range. */
  timeInRange: RangeValues;
  /** Percent of BG readings in each range. */
  readingsInRange: RangeValues;
  readings: number;
  /** BG readings on the last day. */
  lastDayReadings: number;
  /** Boluses on every day. */
  bolusesPerDay: number;
  /** Average units a day. */
  insulinPerDay: { basal: number; bolus: number };
  /** Share of the daily total, in percent. */
  insulinPercent: { basal: number; bolus: number };
  /** Days with each kind of site change, and the days between consecutive ones. */
  siteChanges: Record<'cannula' | 'tubing', { dates: string[]; daysSince: number }>;
}

export interface SeedDataSet {
  /** Stored in the upload record so provisioning can tell which seed an account holds. */
  name: string;
  /** Bump when the data changes; provisioning then replaces the old data set. */
  version: string;
  uploadRecord: Record<string, unknown>;
  datums: (Record<string, unknown> & { type: string; time: string })[];
  /** Times of the first and last datum. */
  range: { start: string; end: string };
  expected: SeedExpectations;
}

const percentages = (counts: RangeValues): RangeValues => {
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
  const result = {} as RangeValues;
  (Object.keys(counts) as BgRange[]).forEach(range => {
    result[range] = bankersRound((counts[range] / total) * 100);
  });
  return result;
};

const countRanges = (values: number[]): RangeValues => {
  const counts: RangeValues = { veryLow: 0, low: 0, target: 0, high: 0, veryHigh: 0 };
  values.forEach(value => {
    counts[classifyBg(value)] += 1;
  });
  return counts;
};

/** Work out what blip should show for these records, following viz's rules. */
function summarize(datums: SeedDataSet['datums']): SeedExpectations {
  const ofType = (type: string, subType?: string) =>
    datums.filter(d => d.type === type && (!subType || d.subType === subType));
  // Every CGM reading counts for the same 5 minutes, so time in range is a share of readings.
  const cbgValues = ofType('cbg').map(d => d.value as number);
  const smbgValues = ofType('smbg').map(d => d.value as number);

  const basal =
    ofType('basal').reduce(
      (sum, d) => sum + ((d.rate as number) * (d.duration as number)) / (60 * MS_IN_MIN),
      0,
    ) / DAYS;
  const bolus = ofType('bolus').reduce((sum, d) => sum + (d.normal as number), 0) / DAYS;

  const siteChange = (target: 'cannula' | 'tubing') => {
    const dates = ofType('deviceEvent', 'prime')
      .filter(d => d.primeTarget === target)
      .map(d => (d.deviceTime as string).slice(0, 10));
    const gaps = dates
      .slice(1)
      .map((date, i) => (Date.parse(date) - Date.parse(dates[i])) / MS_IN_DAY);
    if (new Set(gaps).size !== 1) throw new Error(`${target} fills are not evenly spaced`);
    return { dates, daysSince: gaps[0] };
  };

  return {
    timezone: TIMEZONE,
    firstDay: dateOf(0),
    lastDay: dateOf(DAYS - 1),
    days: DAYS,
    timeInRange: percentages(countRanges(cbgValues)),
    readingsInRange: percentages(countRanges(smbgValues)),
    readings: smbgValues.length,
    lastDayReadings: ofType('smbg').filter(d =>
      (d.deviceTime as string).startsWith(dateOf(DAYS - 1)),
    ).length,
    bolusesPerDay: ofType('bolus').length / DAYS,
    insulinPerDay: { basal, bolus },
    insulinPercent: {
      basal: bankersRound((basal / (basal + bolus)) * 100),
      bolus: bankersRound((bolus / (basal + bolus)) * 100),
    },
    siteChanges: { cannula: siteChange('cannula'), tubing: siteChange('tubing') },
  };
}

function buildTandemSeed(): SeedDataSet {
  const datums: SeedDataSet['datums'] = [];
  for (let day = 0; day < DAYS; day += 1) {
    datums.push({
      type: 'basal',
      deliveryType: 'scheduled',
      rate: BASAL_RATE,
      duration: MS_IN_DAY,
      scheduleName: 'Standard',
      ...at(day, 0),
    });
    cgmDay.forEach((value, slot) => {
      datums.push({
        type: 'cbg',
        units: 'mg/dL',
        value,
        sampleInterval: SAMPLE_INTERVAL,
        ...at(day, slot * 5),
      });
    });
    READING_TIMES[day].forEach(minutes => {
      datums.push({
        type: 'smbg',
        subType: 'manual',
        units: 'mg/dL',
        value: cgmDay[minutes / 5],
        ...at(day, minutes + 2),
      });
    });
    BOLUS_TIMES.forEach(minutes => {
      datums.push({ type: 'bolus', subType: 'normal', normal: BOLUS_UNITS, ...at(day, minutes) });
    });
    if (TUBING_FILL_DAYS.includes(day)) {
      datums.push({ type: 'deviceEvent', subType: 'reservoirChange', ...at(day, hm(18, 55)) });
      datums.push({
        type: 'deviceEvent',
        subType: 'prime',
        primeTarget: 'tubing',
        volume: 15,
        ...at(day, hm(19)),
      });
    }
    if (CANNULA_FILL_DAYS.includes(day)) {
      datums.push({
        type: 'deviceEvent',
        subType: 'prime',
        primeTarget: 'cannula',
        volume: 0.3,
        ...at(day, hm(19, 10)),
      });
    }
  }
  datums.sort((a, b) => a.time.localeCompare(b.time));

  const expected = summarize(datums);
  const designed = {
    timeInRange: expected.timeInRange,
    readingsInRange: expected.readingsInRange,
    insulinPerDay: expected.insulinPerDay,
    insulinPercent: expected.insulinPercent,
    daysSince: {
      cannula: expected.siteChanges.cannula.daysSince,
      tubing: expected.siteChanges.tubing.daysSince,
    },
  };
  if (JSON.stringify(designed) !== JSON.stringify(DESIGN)) {
    throw new Error(
      `The seed data no longer produces its designed numbers.\nDesigned: ${JSON.stringify(DESIGN)}\nActual:   ${JSON.stringify(designed)}`,
    );
  }

  const name = 'tandem-pump-cgm';
  const version = '1.1.0';
  // The upload happens just after the last reading, still on the last day, so it can't move
  // the end of the Basics window.
  const uploadTime = at(DAYS - 1, hm(23, 58));
  return {
    name,
    version,
    uploadRecord: {
      client: { name: SEED_CLIENT_NAME, version, private: { dataset: name } },
      deviceId: DEVICE_ID,
      deviceManufacturers: [DEVICE.manufacturer],
      deviceModel: DEVICE.model,
      deviceSerialNumber: DEVICE.serialNumber,
      deviceTags: ['insulin-pump', 'cgm'],
      ...uploadTime,
      computerTime: uploadTime.deviceTime,
      timezone: TIMEZONE,
    },
    datums,
    range: { start: datums[0].time, end: datums[datums.length - 1].time },
    expected,
  };
}

/** The personal account's data: a Tandem pump with CGM and BG readings. */
export const TANDEM_SEED = buildTandemSeed();
