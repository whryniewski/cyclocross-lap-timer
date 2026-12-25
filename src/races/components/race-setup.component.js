(function () {
  'use strict';

  /**
   * Builds the start list: the numbers of the riders actually taking part. Numbers are added
   * one at a time or as a range, and the race starts with exactly those riders.
   */
  class RaceSetupController {
    constructor($element, $location, RaceService, StartList, RACE_LIMITS, ROUTES) {
      this.element = $element[0];
      this.$location = $location;
      this.raceService = RaceService;
      this.lists = StartList;
      this.limits = RACE_LIMITS;
      this.routes = ROUTES;
    }

    $onInit() {
      /** @type {number[]} sorted, without duplicates */
      this.startList = [];
      this.numberText = '';
      this.rangeFrom = '';
      this.rangeTo = '';
      this.message = '';
    }

    addNumber() {
      const number = parseInt(this.numberText, 10);
      if (!this.lists.isValidNumber(number)) {
        this.message = `Enter a rider number from ${this.limits.MIN_RIDER_NUMBER} to ${this.limits.MAX_RIDER_NUMBER}.`;
        return;
      }
      this.merge([number]);
      this.numberText = '';
      // Synchronous, so the on-screen keyboard stays open for the next number.
      this.element.querySelector('#rider-number').focus();
    }

    addRange() {
      const from = parseInt(this.rangeFrom, 10);
      const to = parseInt(this.rangeTo, 10);
      if (!this.lists.isValidNumber(from) || !this.lists.isValidNumber(to) || from > to) {
        this.message = 'Enter a range such as 1 to 30.';
        return;
      }
      this.merge(this.lists.range(from, to));
      this.rangeFrom = '';
      this.rangeTo = '';
    }

    remove(number) {
      this.startList = this.startList.filter((existing) => existing !== number);
    }

    clear() {
      this.startList = [];
      this.message = '';
    }

    start() {
      if (this.startList.length === 0) {
        return;
      }
      this.raceService.start(this.startList);
      this.$location.path(this.routes.race);
    }

    merge(numbers) {
      const sizeBefore = this.startList.length;
      this.startList = this.lists.normalize(this.startList.concat(numbers));
      const added = this.startList.length - sizeBefore;
      this.message = added < numbers.length ? 'Numbers already on the list were skipped.' : '';
    }
  }

  RaceSetupController.$inject = ['$element', '$location', 'RaceService', 'StartList', 'RACE_LIMITS', 'ROUTES'];

  angular.module('cyclocross.races').component('raceSetup', {
    controller: RaceSetupController,
    template: `
      <div class="screen center-screen">
        <div class="menu-card">
          <h1>New Race</h1>
          <p class="sub">Add the numbers of the riders on the start list.</p>

          <form class="setup-row" ng-submit="$ctrl.addNumber()" novalidate>
            <input id="rider-number" class="setup-input" type="text" inputmode="numeric" pattern="[0-9]*"
                   autocomplete="off" placeholder="Rider #" aria-label="Rider number" ng-model="$ctrl.numberText">
            <button type="submit" class="btn btn--secondary">Add</button>
          </form>

          <form class="setup-row" ng-submit="$ctrl.addRange()" novalidate>
            <input class="setup-input" type="text" inputmode="numeric" pattern="[0-9]*"
                   autocomplete="off" placeholder="From" aria-label="First number of range" ng-model="$ctrl.rangeFrom">
            <span class="setup-row__separator">to</span>
            <input class="setup-input" type="text" inputmode="numeric" pattern="[0-9]*"
                   autocomplete="off" placeholder="To" aria-label="Last number of range" ng-model="$ctrl.rangeTo">
            <button type="submit" class="btn btn--secondary">Add range</button>
          </form>

          <p class="setup-message" role="status" ng-if="$ctrl.message">{{ $ctrl.message }}</p>

          <div class="start-list">
            <div class="start-list__header">
              <span>{{ $ctrl.startList.length }} {{ $ctrl.startList.length === 1 ? 'rider' : 'riders' }} on the start list</span>
              <button type="button" class="btn btn--link btn--link-danger" ng-if="$ctrl.startList.length"
                      ng-click="$ctrl.clear()">Clear</button>
            </div>
            <div class="start-list__chips" ng-if="$ctrl.startList.length">
              <button type="button" class="chip" ng-repeat="number in $ctrl.startList track by number"
                      aria-label="Remove rider {{ number }}" ng-click="$ctrl.remove(number)">
                #{{ number }} <span aria-hidden="true">&times;</span>
              </button>
            </div>
          </div>

          <button type="button" class="btn btn--primary btn--block"
                  ng-disabled="!$ctrl.startList.length" ng-click="$ctrl.start()">Start the race</button>
          <a class="btn btn--secondary btn--block" ng-href="#!{{ $ctrl.routes.start }}">Back</a>
        </div>
      </div>`
  });
})();
