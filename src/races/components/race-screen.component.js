(function () {
  'use strict';

  /** The screen used while racing: rider buttons, on-screen keypad, undo and finish. */
  class RaceScreenController {
    constructor($location, RaceService, VibrateService, Race, ROUTES) {
      this.$location = $location;
      this.raceService = RaceService;
      this.LastAction = Race.LastAction;
      this.routes = ROUTES;
      this.vibrateService = VibrateService;
    }

    $onInit() {
      // The route guard guarantees a race is in progress.
      this.race = this.raceService.activeRace;
      this.isConfirmingFinish = false;
      this.isKeypadVisible = true;
      this.raceSort = false;
    }

    toggleKeypad() {
      this.isKeypadVisible = !this.isKeypadVisible;
    }

    toggleSort() {
      this.raceSort = !this.raceSort;
    }

    recordPass(number) {
      this.vibrateService.vibrate(50);
      this.raceService.recordPass(number);
    }

    undo() {
      this.raceService.undo();
    }

    requestFinish() {
      this.isConfirmingFinish = true;
    }

    cancelFinish() {
      this.isConfirmingFinish = false;
    }

    confirmFinish() {
      const finishedRace = this.raceService.finish();
      this.$location.path(this.routes.report(finishedRace.id)).search(this.routes.afterFinishSearch);
    }
  }

  RaceScreenController.$inject = ['$location', 'RaceService', 'VibrateService', 'Race', 'ROUTES'];

  angular.module('cyclocross.races').component('raceScreen', {
    controller: RaceScreenController,
    template: `
      <div class="screen">
        <div class="race-header">
          <div>
            <h1>Race in progress</h1>
            <p class="sub">Tap the number of racer passing the lap</p>
          </div>
          <race-clock start-time="$ctrl.race.startTime"></race-clock>
        </div>

          <div class="controls-panel">
            <div class="last-action">
              <span ng-if="$ctrl.race.lastAction.type === $ctrl.LastAction.PASS">
                Recorded <b>#{{ $ctrl.race.lastAction.number }}</b>
                at {{ $ctrl.race.lastAction.time - $ctrl.race.startTime | elapsed }}
              </span>
              <span ng-if="$ctrl.race.lastAction.type === $ctrl.LastAction.UNDO">Last action undone.</span>
              <span ng-if="!$ctrl.race.lastAction">No passes recorded yet.</span>
            </div>
            <button type="button" class="btn btn--secondary"
                    ng-disabled="!$ctrl.race.canUndo" ng-click="$ctrl.undo()">&#8617; Undo</button>
            <button type="button" class="btn btn--secondary" ng-click="$ctrl.toggleKeypad()"
                    aria-expanded="{{ $ctrl.isKeypadVisible }}">
              &#9000; {{ $ctrl.isKeypadVisible ? 'Hide' : 'Show' }} keypad
            </button>
            <button type="button" class="btn btn--secondary" ng-click="$ctrl.toggleSort()"
                    aria-expanded="{{ $ctrl.startingSort }}">
              &#8645; {{ $ctrl.raceSort ? 'Startlist' : 'Race' }} sort
            </button>
            <button type="button" class="btn btn--danger" ng-click="$ctrl.requestFinish()">Finish Race</button>
          </div>

        <!-- ng-show (not ng-if) keeps a half-typed number when the keypad is hidden. -->
        <rider-keypad ng-show="$ctrl.isKeypadVisible" on-submit="$ctrl.recordPass(number)"></rider-keypad>

        <div class="race-body">


          <div class="riders-panel">
            <custom-entry on-submit="$ctrl.recordPass(number)"></custom-entry>
            <rider-grid riders="$ctrl.raceSort ? $ctrl.race.order : $ctrl.race.startList" pass-counts="$ctrl.race.passCounts"
                        on-select="$ctrl.recordPass(number)"></rider-grid>
          </div>


        </div>

        <confirm-dialog ng-if="$ctrl.isConfirmingFinish"
                        heading="Finish the race?"
                        message="This will stop recording and generate the final report. This cannot be undone."
                        confirm-label="Finish Race"
                        on-confirm="$ctrl.confirmFinish()"
                        on-cancel="$ctrl.cancelFinish()"></confirm-dialog>
      </div>`
  });
})();
