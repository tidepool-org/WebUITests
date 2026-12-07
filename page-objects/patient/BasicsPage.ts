import { step } from '@fixtures/base';
import { Locator, Page } from '@playwright/test';
import PatientNav from '@pom/patient/PatientNavigation';
import NavigationSection from '@components/navigation.section';

/**
 * A Basics calendar section. The calendar spans whole weeks; days outside the period are shaded
 * and lack the `Calendar-day` class. Pointing at a day with data swaps it for a "hover" day that
 * shows the date and the day's count, and clicking that opens Daily for the date.
 */
export interface CalendarSection {
  container: Locator;
  /** The days inside the period. */
  days: Locator;
  /** The last day of the period. */
  mostRecentDay: Locator;
  /** The day being pointed at. */
  hoveredDay: Locator;
}

function calendar(page: Page, type: string): CalendarSection {
  const container = page.locator(`.Calendar-container-${type}`);
  return {
    container,
    days: container.locator('.Calendar-day'),
    mostRecentDay: container.locator('.Calendar-day-most-recent'),
    hoveredDay: container.locator('.Calendar-day--HOVER'),
  };
}

export interface SiteChangesSection extends CalendarSection {
  cannulaFill: Locator;
  tubingFill: Locator;
  /** Site change markers of each kind; only the chosen kind is drawn. */
  cannulaChanges: Locator;
  tubingChanges: Locator;
  /** "N days" under each marker; empty for a change with no earlier one. */
  daysSince: Locator;
}

/**
 * A statistic in the sidebar. Bar i and label i belong together. Pointing at a bar replaces the
 * title with the bar's own, e.g. "Time Below Range" (newer blip builds also add its limits).
 */
export interface Stat {
  container: Locator;
  title: Locator;
  /** The legend under the bars, e.g. the range limits "<54" to ">250". */
  legend: Locator;
  bars: Locator;
  barLabels: Locator;
}

function stat(page: Page, id: string): Stat {
  const container = page.locator(`#Stat--${id}`);
  return {
    container,
    // Some statistics hold a second line with its own title (Avg. Daily Insulin under the
    // insulin ratio); the statistic's own title comes first.
    title: container.locator('[class^="Stat--chartTitleText"]').first(),
    legend: container.getByRole('listitem'),
    bars: container.locator('.HoverBar'),
    barLabels: container.locator('.HoverBarLabel'),
  };
}

export default class PatientDataBasicsPage {
  page: Page;

  /** Opens the signed-in patient's data, which shows Basics when the latest data is a pump's. */
  url: string;

  navigationBar: NavigationSection;

  navigationSubMenu: PatientNav;

  sectionTitles: Locator;

  bgReadings: CalendarSection;

  insulin: CalendarSection;

  siteChanges: SiteChangesSection;

  basals: CalendarSection;

  /** BGM/CGM switch above the statistics. The selected source's label is marked active. */
  bgSource: { toggle: Locator; selected: Locator };

  stats: {
    timeInRange: Stat;
    readingsInRange: Stat;
    totalInsulin: Stat;
  };

  constructor(page: Page) {
    this.page = page;
    this.url = '/patients/data';
    this.navigationBar = new NavigationSection(page);
    this.navigationSubMenu = new PatientNav(page);
    this.sectionTitles = page.locator('#tidelineMain').getByRole('heading');

    this.bgReadings = calendar(page, 'fingersticks');
    this.insulin = calendar(page, 'boluses');
    const siteChanges = calendar(page, 'siteChanges');
    this.siteChanges = {
      ...siteChanges,
      cannulaFill: page.getByLabel('Cannula Fill'),
      tubingFill: page.getByLabel('Tubing Fill'),
      cannulaChanges: siteChanges.container.locator('.Change--cannula'),
      tubingChanges: siteChanges.container.locator('.Change--tubing'),
      daysSince: siteChanges.container.locator('.Change-daysSince-text'),
    };
    this.basals = calendar(page, 'basals');

    const toggle = page.locator('.toggle-container');
    this.bgSource = {
      toggle,
      selected: toggle.locator('[class*="TwoOptionToggle--active"]'),
    };

    this.stats = {
      timeInRange: stat(page, 'timeInRange'),
      readingsInRange: stat(page, 'readingsInRange'),
      totalInsulin: stat(page, 'totalInsulin'),
    };
  }

  @step('Navigate to the patient data view')
  async goto(): Promise<void> {
    await this.page.goto(this.url);
  }

  /** Switch the statistics to BGM or CGM data. Does nothing if it is already selected. */
  async selectBgSource(source: 'BGM' | 'CGM'): Promise<void> {
    if ((await this.bgSource.selected.innerText()) !== source) await this.bgSource.toggle.click();
  }
}
