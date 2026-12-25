(function () {
  'use strict';

  /** Home screen: start a new race or browse the stored ones. */
  class StartMenuController {
    constructor(ROUTES) {
      this.routes = ROUTES;
    }
  }

  StartMenuController.$inject = ['ROUTES'];

  angular.module('cyclocross').component('startMenu', {
    controller: StartMenuController,
    template: `
      <div class="screen center-screen">
        <div class="menu-card">
          <h1>Cyclocross Lap Timer</h1>
          <p class="sub">Track riders lap times and finishing order.</p>
          <a class="btn btn--primary" ng-href="#!{{ $ctrl.routes.newRace }}">New Race</a>
          <a class="btn btn--secondary" ng-href="#!{{ $ctrl.routes.races }}">Previous Races</a>
        </div>
      </div>`
  });
})();
