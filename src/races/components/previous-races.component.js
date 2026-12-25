(function () {
  'use strict';

  /** Lists the archived races; each can be opened or (after confirmation) deleted. */
  class PreviousRacesController {
    constructor(RaceArchive, ROUTES) {
      this.archive = RaceArchive;
      this.routes = ROUTES;
    }

    $onInit() {
      this.pendingDelete = null;
      this.refresh();
    }

    refresh() {
      this.races = this.archive.list();
    }

    requestDelete(race) {
      this.pendingDelete = race;
    }

    cancelDelete() {
      this.pendingDelete = null;
    }

    confirmDelete() {
      this.archive.remove(this.pendingDelete.id);
      this.pendingDelete = null;
      this.refresh();
    }
  }

  PreviousRacesController.$inject = ['RaceArchive', 'ROUTES'];

  angular.module('cyclocross.races').component('previousRaces', {
    controller: PreviousRacesController,
    template: `
      <div class="screen">
        <h1>Previous Races</h1>
        <p class="sub">All races stored on this device.</p>

        <p class="empty-msg" ng-if="!$ctrl.races.length">No previous races yet.</p>

        <div class="archive-list" ng-if="$ctrl.races.length">
          <div class="archive-item" ng-repeat="race in $ctrl.races track by race.id">
            <div>
              <div>{{ race.riderCount }} riders</div>
              <div class="meta">{{ race.startTime | dateShort }}</div>
            </div>
            <div class="archive-actions">
              <a class="btn btn--link" ng-href="#!{{ $ctrl.routes.report(race.id) }}">View Report</a>
              <button type="button" class="btn btn--link btn--link-danger"
                      ng-click="$ctrl.requestDelete(race)">Delete</button>
            </div>
          </div>
        </div>

        <div class="screen__footer">
          <a class="btn btn--secondary" ng-href="#!{{ $ctrl.routes.start }}">Back</a>
        </div>

        <confirm-dialog ng-if="$ctrl.pendingDelete"
                        heading="Delete the archived race?"
                        message="This cannot be recovered."
                        confirm-label="Delete"
                        on-confirm="$ctrl.confirmDelete()"
                        on-cancel="$ctrl.cancelDelete()"></confirm-dialog>
      </div>`
  });
})();
