(function () {
  'use strict';

  const CSV_MIME_TYPE = 'text/csv;charset=utf-8;';

  /** Finishing order and passing times of one archived race (`/races/:id`). */
  class RaceReportController {
    constructor($routeParams, $location, RaceArchive, ReportService, FileDownloader, ROUTES) {
      this.$routeParams = $routeParams;
      this.$location = $location;
      this.archive = RaceArchive;
      this.reports = ReportService;
      this.downloader = FileDownloader;
      this.routes = ROUTES;
    }

    $onInit() {
      this.race = this.archive.find(this.$routeParams.id);
      this.standings = this.race ? this.reports.standings(this.race) : [];

      const openedAfterFinish = this.$location.search().from === this.routes.afterFinishSearch.from;
      this.backPath = openedAfterFinish ? this.routes.start : this.routes.races;
    }

    downloadCsv() {
      this.downloader.saveText(
        this.reports.csvFilename(this.race),
        this.reports.toCsv(this.race, this.standings),
        CSV_MIME_TYPE
      );
    }
  }

  RaceReportController.$inject = [
    '$routeParams', '$location', 'RaceArchive', 'ReportService', 'FileDownloader', 'ROUTES'
  ];

  angular.module('cyclocross.races').component('raceReport', {
    controller: RaceReportController,
    template: `
      <div class="screen center-screen" ng-if="!$ctrl.race">
        <p>Report not found.</p>
        <a class="btn btn--primary" ng-href="#!{{ $ctrl.routes.start }}">Back to start</a>
      </div>

      <div class="screen" ng-if="$ctrl.race">
        <h1>Race Report</h1>
        <p class="sub">{{ $ctrl.race.riderCount }} riders &middot; started {{ $ctrl.race.startTime | dateTime }}</p>

        <div class="report-actions">
          <button type="button" class="btn btn--secondary" ng-click="$ctrl.downloadCsv()">&#11015; Download CSV</button>
          <a class="btn btn--primary" ng-href="#!{{ $ctrl.backPath }}">Back</a>
        </div>

        <div class="table-scroll">
          <table class="report">
            <thead>
              <tr><th>Pos.</th><th>Rider</th><th>Laps</th><th>Total time</th><th>All lap times</th></tr>
            </thead>
            <tbody>
              <tr ng-repeat="row in $ctrl.standings track by row.number">
                <td>{{ row.position }}</td>
                <td>#{{ row.number }}</td>
                <td>{{ row.passCount }}</td>
                <td>{{ row.dnf ? 'DNF' : (row.lastElapsed | elapsed) }}</td>
                <td class="times-cell">{{ (row.elapsedTimes | elapsedList) || '&mdash;' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>`
  });
})();
