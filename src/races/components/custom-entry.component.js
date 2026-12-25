(function () {
  'use strict';

  /**
   * Button that expands into a numeric field for riders who are not in the list (late entries,
   * or a number the user wants to type instead of finding it). Reports the typed number through
   * `on-submit` and collapses again.
   */
  class CustomEntryController {
    constructor() {
      this.isOpen = false;
      this.value = '';
    }

    open() {
      this.value = '';
      this.isOpen = true;
    }

    close() {
      this.isOpen = false;
    }

    submit() {
      const number = parseInt(this.value, 10);
      this.close();
      if (Number.isInteger(number) && number > 0) {
        this.onSubmit({ number });
      }
    }

    handleKeydown(event) {
      if (event.key === 'Escape') {
        this.close();
      }
    }
  }

  angular.module('cyclocross.races').component('customEntry', {
    bindings: { onSubmit: '&' },
    controller: CustomEntryController,
    template: `
      <button type="button" class="custom-btn" ng-if="!$ctrl.isOpen" ng-click="$ctrl.open()">
        + Enter rider number
      </button>
      <form class="custom-input-wrap" ng-if="$ctrl.isOpen" ng-submit="$ctrl.submit()" novalidate>
        <input type="text" inputmode="numeric" pattern="[0-9]*" placeholder="Rider #" autocomplete="off"
               aria-label="Rider number" ng-model="$ctrl.value" ng-keydown="$ctrl.handleKeydown($event)" auto-focus>
        <button type="submit" class="btn btn--primary" aria-label="Confirm">&#10003;</button>
        <button type="button" class="btn btn--secondary" aria-label="Cancel" ng-click="$ctrl.close()">&#10005;</button>
      </form>`
  });
})();
