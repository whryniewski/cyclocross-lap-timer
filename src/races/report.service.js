(function () {
  'use strict';

  const CSV_COLUMNS = [
    'Position',
    'Rider Number',
    'Passes',
    'Last Passing (elapsed)',
    'Last Passing (clock time)',
    'All Passing Times (elapsed)'
  ];

  /**
   * @typedef {Object} Standing  one row of the report
   * @property {number} position
   * @property {number} number
   * @property {number} passCount
   * @property {boolean} dnf              true when the rider never passed
   * @property {number|null} lastPassTime epoch milliseconds
   * @property {number|null} lastElapsed  time from the race start to the last pass
   * @property {number[]} elapsedTimes    time from the race start to every pass
   */

  /** Riders with more passes rank first; equal passes rank by who passed earliest last. */
  function compareStandings(a, b) {
    if (a.passCount !== b.passCount) {
      return b.passCount - a.passCount;
    }
    if (a.passCount > 0 && a.lastPassTime !== b.lastPassTime) {
      return a.lastPassTime - b.lastPassTime;
    }
    return a.number - b.number;
  }

  function buildStanding(race, number, passTimes) {
    const times = passTimes.slice().sort((a, b) => a - b);
    const lastPassTime = times.length > 0 ? times[times.length - 1] : null;
    return {
      number,
      passCount: times.length,
      dnf: times.length === 0,
      lastPassTime,
      lastElapsed: lastPassTime === null ? null : lastPassTime - race.startTime,
      elapsedTimes: times.map((time) => time - race.startTime)
    };
  }

  function csvCell(value) {
    const text = String(value);
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  }

  function csvLine(cells) {
    return cells.map(csvCell).join(',');
  }

  /** Builds the finishing order of a race and its CSV export. */
  class ReportService {
    constructor(TimeFormatter) {
      this.formatter = TimeFormatter;
    }

    /**
     * Ranks every rider on the start list, plus late entries that passed. Riders without a
     * pass are listed last, as DNF.
     * @param {FinishedRace} race
     * @returns {Standing[]}
     */
    standings(race) {
      const passTimesByRider = new Map();
      race.startList.forEach((number) => passTimesByRider.set(number, []));
      race.passes.forEach(({ number, time }) => {
        if (!passTimesByRider.has(number)) {
          passTimesByRider.set(number, []);
        }
        passTimesByRider.get(number).push(time);
      });

      return Array.from(passTimesByRider, ([number, times]) => buildStanding(race, number, times))
        .sort(compareStandings)
        .map((standing, index) => Object.assign(standing, { position: index + 1 }));
    }

    /**
     * @param {FinishedRace} race
     * @param {Standing[]} standings
     * @returns {string}
     */
    toCsv(race, standings) {
      const rows = standings.map((standing) => [
        standing.position,
        standing.number,
        standing.passCount,
        standing.dnf ? 'DNF' : this.formatter.elapsed(standing.lastElapsed),
        standing.dnf ? '' : this.formatter.clockTime(standing.lastPassTime),
        this.formatter.elapsedList(standing.elapsedTimes, ' | ')
      ]);

      return [
        ['Cyclocross Race Report'],
        ['Race date', this.formatter.dateTime(race.startTime)],
        ['Number of riders', race.riderCount],
        [],
        CSV_COLUMNS,
        ...rows
      ].map(csvLine).join('\n');
    }

    /** @returns {string} e.g. `cyclocross-report-2026-10-20-14-03-27.csv` */
    csvFilename(race) {
      const timestamp = new Date(race.startTime).toISOString().slice(0, 19).replace(/[:T]/g, '-');
      return `cyclocross-report-${timestamp}.csv`;
    }
  }

  ReportService.$inject = ['TimeFormatter'];

  angular.module('cyclocross.races').service('ReportService', ReportService);
})();
