import { expect, test } from '@fixtures/base';
import { TEST_TAGS, createValidatedTags } from '@fixtures/test-tags';
import PatientDataBasicsPage, { type CalendarSection } from '@pom/patient/BasicsPage';
import type { Page } from '@playwright/test';
import { TANDEM_SEED, type BgRange } from '../../utilities/seed-data';

// The personal account holds the synthetic Tandem pump and CGM data in utilities/seed-data.ts,
// uploaded by `npm run provision-accounts`. Every expected value comes from that module, so the
// tests and the data can't drift apart. Nothing is uploaded during a run.
const seed = TANDEM_SEED.expected;

/** A YYYY-MM-DD date formatted the way blip shows it. */
const formatDate = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', { ...options, timeZone: 'UTC' });
const MONTH_DAY_YEAR = { month: 'short', day: 'numeric', year: 'numeric' } as const;

/** The range bars of Time In Range and Readings In Range, in the order blip draws them. */
const RANGE_BARS: { range: BgRange; title: string; limits: string }[] = [
  { range: 'veryLow', title: 'Below Range', limits: '<54' },
  { range: 'low', title: 'Below Range', limits: '54-69' },
  { range: 'target', title: 'In Range', limits: '70-180' },
  { range: 'high', title: 'Above Range', limits: '181-250' },
  { range: 'veryHigh', title: 'Above Range', limits: '>250' },
];

/** Open the patient's data, which should land on Basics for the seeded 14 days. */
async function openBasics(page: Page): Promise<PatientDataBasicsPage> {
  const basics = new PatientDataBasicsPage(page);
  await basics.goto();
  await page.waitForURL(/\/patients\/[^/]+\/data/);
  await expect(
    basics.navigationSubMenu.currentDate,
    'Basics covers the seeded 14 days. If not, run `npm run provision-accounts` for this environment.',
  ).toHaveText(
    `${formatDate(seed.firstDay, MONTH_DAY_YEAR)} - ${formatDate(seed.lastDay, MONTH_DAY_YEAR)}`,
    { timeout: 30_000 },
  );
  return basics;
}

const GIVEN_BASICS = {
  title: 'Given the personal account is on Basics',
  detail:
    "Open the personal account's data. Its seeded Tandem pump and CGM data covers Jan 5 to Jan 18, 2026, so Basics opens on that period.",
};

test.describe('Personal - Basics view with seeded Tandem pump and CGM data', () => {
  test(
    'Personal - Basics - Opens on the 14 days ending at the latest data',
    {
      tag: createValidatedTags([
        TEST_TAGS.PATIENT,
        TEST_TAGS.PERSONAL,
        TEST_TAGS.UI,
        TEST_TAGS.HIGH,
        TEST_TAGS.RELATED('DPFR-206'),
        TEST_TAGS.RELATED('DPFR-216'),
        TEST_TAGS.RELATED('DPFR-218'),
      ]),
    },
    async ({ page }) => {
      let basics: PatientDataBasicsPage;

      await test.step(
        'When the patient opens their data',
        async () => {
          basics = await openBasics(page);
        },
        {
          detail:
            "Open the personal account's data. Its latest data comes from a pump, so Basics is the default view.",
        },
      );

      await test.step(
        'Then Basics shows the 14 days ending on the day of the latest data',
        async () => {
          await expect(basics.navigationSubMenu.activeView).toHaveText('Basics');
          await expect(basics.navigationSubMenu.currentDate).toHaveText(
            `${formatDate(seed.firstDay, MONTH_DAY_YEAR)} - ${formatDate(seed.lastDay, MONTH_DAY_YEAR)}`,
          );
        },
        {
          detail: `Confirm the Basics tab is selected and the title reads "${formatDate(seed.firstDay, MONTH_DAY_YEAR)} - ${formatDate(seed.lastDay, MONTH_DAY_YEAR)}".`,
        },
      );

      await test.step(
        'And the sections are shown in order, each with a calendar of the period',
        async () => {
          await expect(basics.sectionTitles).toHaveText([
            'BG readings',
            'Insulin',
            'Site Changes',
            'Basals',
          ]);
          for (const section of [basics.bgReadings, basics.insulin, basics.siteChanges]) {
            await expect(section.days).toHaveCount(seed.days);
          }
        },
        {
          detail: `Confirm the sections read BG readings, Insulin, Site Changes, Basals, and the first three calendars each have ${seed.days} days in the period.`,
        },
      );
    },
  );

  const calendars: {
    name: string;
    section: (basics: PatientDataBasicsPage) => CalendarSection;
    count: number;
  }[] = [
    { name: 'BG readings', section: b => b.bgReadings, count: seed.lastDayReadings },
    { name: 'Insulin', section: b => b.insulin, count: seed.bolusesPerDay },
  ];

  for (const { name, section, count } of calendars) {
    test(
      `Personal - Basics - ${name}: pointing at a day shows its count and clicking it opens Daily`,
      {
        tag: createValidatedTags([
          TEST_TAGS.PATIENT,
          TEST_TAGS.PERSONAL,
          TEST_TAGS.UI,
          TEST_TAGS.HIGH,
          TEST_TAGS.RELATED('DPFR-221'),
          TEST_TAGS.RELATED('DPFR-222'),
        ]),
      },
      async ({ page }) => {
        let calendar: CalendarSection;
        let basics: PatientDataBasicsPage;
        const lastDay = formatDate(seed.lastDay, { month: 'short', day: 'numeric' });

        await test.step(
          GIVEN_BASICS.title,
          async () => {
            basics = await openBasics(page);
            calendar = section(basics);
          },
          { detail: GIVEN_BASICS.detail },
        );

        await test.step(
          `When the patient points at the last day of the ${name} calendar`,
          async () => {
            await calendar.mostRecentDay.hover();
          },
          { detail: `Hover over ${lastDay}, the last day of the period, in ${name}.` },
        );

        await test.step(
          'Then the day shows its date and count',
          async () => {
            await expect(calendar.hoveredDay).toHaveText(new RegExp(`^${lastDay}\\s*${count}$`));
          },
          { detail: `Confirm the day reads "${lastDay}" and ${count}, its number of events.` },
        );

        await test.step(
          'When the patient clicks it',
          async () => {
            await calendar.hoveredDay.click();
          },
          { detail: 'Click the highlighted day.' },
        );

        await test.step(
          'Then Daily opens on that date',
          async () => {
            await page.waitForURL(/\/data\/daily/);
            await expect(basics.navigationSubMenu.activeView).toHaveText('Daily');
            await expect(basics.navigationSubMenu.currentDate).toHaveText(
              formatDate(seed.lastDay, { weekday: 'short', ...MONTH_DAY_YEAR }),
            );
          },
          {
            detail: `Confirm the Daily tab is selected and the date reads "${formatDate(seed.lastDay, { weekday: 'short', ...MONTH_DAY_YEAR })}".`,
          },
        );
      },
    );
  }

  test(
    'Personal - Basics - Site changes follow the chosen fill type',
    {
      tag: createValidatedTags([
        TEST_TAGS.PATIENT,
        TEST_TAGS.PERSONAL,
        TEST_TAGS.UI,
        TEST_TAGS.API,
        TEST_TAGS.MEDIUM,
        TEST_TAGS.RELATED('DPFR-394'),
      ]),
    },
    async ({ page }) => {
      let basics: PatientDataBasicsPage;
      const { cannula, tubing } = seed.siteChanges;
      // The first change has no earlier one to count from, so it shows no number.
      const daysSince = (days: number, changes: number) => [
        '',
        ...Array.from({ length: changes - 1 }, () => new RegExp(`^${days}\\s*days$`)),
      ];

      /** Pick a fill type and wait for blip to save it to the patient's settings. */
      const choose = async (radio: 'cannulaFill' | 'tubingFill', source: string) => {
        const saved = page.waitForResponse(
          r => r.request().method() === 'PUT' && /\/metadata\/[^/]+\/settings$/.test(r.url()),
          { timeout: 15_000 },
        );
        await basics.siteChanges[radio].click();
        const response = await saved;
        expect(response.ok(), 'the settings update succeeds').toBe(true);
        expect(response.request().postDataJSON()).toMatchObject({ siteChangeSource: source });
      };

      await test.step(
        GIVEN_BASICS.title,
        async () => {
          basics = await openBasics(page);
          // The radio's state is the saved choice once the section has rendered.
          await expect(basics.siteChanges.cannulaFill).toBeVisible();
          if (!(await basics.siteChanges.cannulaFill.isChecked())) {
            await choose('cannulaFill', 'cannulaPrime');
          }
          await expect(basics.siteChanges.cannulaFill).toBeChecked();
        },
        {
          detail: `${GIVEN_BASICS.detail} Site Changes shows Cannula Fill, the default for a Tandem pump.`,
        },
      );

      await test.step(
        'Then Site Changes marks each cannula fill with the days since the previous one',
        async () => {
          await expect(basics.siteChanges.cannulaChanges).toHaveCount(cannula.dates.length);
          await expect(basics.siteChanges.tubingChanges).toHaveCount(0);
          await expect(basics.siteChanges.daysSince).toHaveText(
            daysSince(cannula.daysSince, cannula.dates.length),
          );
        },
        {
          detail: `Confirm ${cannula.dates.length} cannula fills are marked, every ${cannula.daysSince} days, and no tubing fills.`,
        },
      );

      await test.step(
        'When the patient chooses Tubing Fill',
        async () => {
          await choose('tubingFill', 'tubingPrime');
        },
        {
          detail:
            'Select Tubing Fill. blip saves the choice to the patient\'s settings (PUT /metadata/{userId}/settings with siteChangeSource "tubingPrime").',
        },
      );

      await test.step(
        'Then Site Changes marks each tubing fill instead',
        async () => {
          await expect(basics.siteChanges.tubingChanges).toHaveCount(tubing.dates.length);
          await expect(basics.siteChanges.cannulaChanges).toHaveCount(0);
          await expect(basics.siteChanges.daysSince).toHaveText(
            daysSince(tubing.daysSince, tubing.dates.length),
          );
        },
        {
          detail: `Confirm ${tubing.dates.length} tubing fills are marked, every ${tubing.daysSince} days, and no cannula fills.`,
        },
      );

      await test.cleanupStep(
        'Cleanup: choose Cannula Fill again',
        async () => {
          if (!(await basics.siteChanges.cannulaFill.isChecked())) {
            await choose('cannulaFill', 'cannulaPrime');
          }
        },
        {
          detail: 'Put the saved choice back to Cannula Fill so the next run starts the same way.',
        },
      );
    },
  );

  test(
    'Personal - Basics - Statistics show time in range, readings in range and insulin',
    {
      tag: createValidatedTags([
        TEST_TAGS.PATIENT,
        TEST_TAGS.PERSONAL,
        TEST_TAGS.UI,
        TEST_TAGS.HIGH,
        TEST_TAGS.RELATED('DPFR-245'),
        TEST_TAGS.RELATED('DPFR-249'),
        TEST_TAGS.RELATED('DPFR-273'),
        TEST_TAGS.RELATED('DPFR-279'),
        TEST_TAGS.RELATED('DPFR-280'),
        TEST_TAGS.RELATED('DPFR-291'),
        TEST_TAGS.RELATED('DPFR-292'),
      ]),
    },
    async ({ page }) => {
      let basics: PatientDataBasicsPage;

      await test.step(
        GIVEN_BASICS.title,
        async () => {
          basics = await openBasics(page);
        },
        { detail: GIVEN_BASICS.detail },
      );

      await test.step(
        'Then CGM is the selected BG source',
        async () => {
          await expect(basics.bgSource.selected).toHaveText('CGM');
          await expect(basics.stats.timeInRange.title).toHaveText('Avg. Daily Time In Range');
          await expect(basics.stats.readingsInRange.container).toHaveCount(0);
        },
        {
          detail:
            'Confirm the BGM/CGM switch is on CGM and the statistics show Avg. Daily Time In Range, not Readings In Range.',
        },
      );

      await test.step(
        'And each Time In Range bar shows its share of CGM time',
        async () => {
          const stat = basics.stats.timeInRange;
          await expect(stat.legend).toHaveText(RANGE_BARS.map(b => b.limits));
          for (const [i, { range, title }] of RANGE_BARS.entries()) {
            await stat.bars.nth(i).hover();
            await expect(stat.title).toContainText(`Time ${title}`);
            await expect(stat.barLabels.nth(i)).toHaveText(`${seed.timeInRange[range]}%`);
          }
        },
        {
          detail: `Confirm the legend lists ${RANGE_BARS.map(b => b.limits).join(', ')}, then hover over each bar. Very low to very high read ${RANGE_BARS.map(b => `${seed.timeInRange[b.range]}%`).join(', ')}.`,
        },
      );

      await test.step(
        'And the insulin bars show average daily basal and bolus',
        async () => {
          const stat = basics.stats.totalInsulin;
          const expected = {
            Basal: { percent: seed.insulinPercent.basal, units: seed.insulinPerDay.basal },
            Bolus: { percent: seed.insulinPercent.bolus, units: seed.insulinPerDay.bolus },
          };
          const seen: string[] = [];
          for (let i = 0; i < 2; i += 1) {
            await stat.bars.nth(i).hover();
            await expect(stat.title).toHaveText(/^(Basal|Bolus) Insulin$/);
            const kind = (await stat.title.innerText()).split(' ')[0] as 'Basal' | 'Bolus';
            seen.push(kind);
            await expect(stat.barLabels.nth(i)).toHaveText(
              `${expected[kind].percent}%${expected[kind].units.toFixed(1)}U`,
            );
          }
          expect(seen.sort()).toEqual(['Basal', 'Bolus']);
          const total = seed.insulinPerDay.basal + seed.insulinPerDay.bolus;
          await expect(stat.container).toContainText(`Avg. Daily Insulin${total.toFixed(1)}U`);
        },
        {
          detail: `Hover over each bar. Basal reads ${seed.insulinPercent.basal}% and ${seed.insulinPerDay.basal.toFixed(1)} U, bolus ${seed.insulinPercent.bolus}% and ${seed.insulinPerDay.bolus.toFixed(1)} U, and Avg. Daily Insulin ${(seed.insulinPerDay.basal + seed.insulinPerDay.bolus).toFixed(1)} U.`,
        },
      );

      await test.step(
        'When the patient switches the statistics to BGM',
        async () => {
          await basics.selectBgSource('BGM');
          await expect(basics.bgSource.selected).toHaveText('BGM');
        },
        { detail: 'Click the BGM/CGM switch.' },
      );

      await test.step(
        'Then each Readings In Range bar shows its share of BG readings',
        async () => {
          const stat = basics.stats.readingsInRange;
          await expect(stat.title).toHaveText('Avg. Daily Readings In Range');
          await expect(basics.stats.timeInRange.container).toHaveCount(0);
          await expect(stat.legend).toHaveText(RANGE_BARS.map(b => b.limits));
          for (const [i, { range, title }] of RANGE_BARS.entries()) {
            await stat.bars.nth(i).hover();
            await expect(stat.title).toContainText(`Readings ${title}`);
            await expect(stat.barLabels.nth(i)).toHaveText(`${seed.readingsInRange[range]}%`);
          }
        },
        {
          detail: `Confirm Avg. Daily Readings In Range replaces Time In Range, and its bars, very low to very high, read ${RANGE_BARS.map(b => `${seed.readingsInRange[b.range]}%`).join(', ')} of the ${seed.readings} readings.`,
        },
      );
    },
  );
});
