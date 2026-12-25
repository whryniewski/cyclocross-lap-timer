(function () {
  'use strict';

  const TICK_MS = 100;

  /**
   * Live elapsed time of a race.
   *
   * It ticks ten times a second, so it refreshes only its own scope (`$scope.$digest()`)
   * instead of triggering an application-wide digest on every tick.
   */
  class RaceClockController {
    constructor($scope, $interval, Clock) {
      this.$scope = $scope;
      this.$interval = $interval;
      this.clock = Clock;
    }

    $onInit() {
      this.refresh();
      this.timer = this.$interval(() => {
        this.refresh();
        this.$scope.$digest();
      }, TICK_MS, 0, false);
    }

    $onDestroy() {
      this.$interval.cancel(this.timer);
    }

    refresh() {
      this.elapsed = this.clock.now() - this.startTime;
    }
  }

  RaceClockController.$inject = ['$scope', '$interval', 'Clock'];

  angular.module('cyclocross.races').component('raceClock', {
    bindings: { startTime: '<' },
    controller: RaceClockController,
    template: '<span class="clock">{{ $ctrl.elapsed | elapsed }}</span>'
  });
})();
