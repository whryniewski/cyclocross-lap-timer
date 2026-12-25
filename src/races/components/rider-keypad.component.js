(function () {
  'use strict';

  const DIGIT_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  /**
   * On-screen numeric keypad for typing a rider number without the system keyboard.
   * Digits build up in the display; the confirm key reports the number through `on-submit`
   * and clears the display, ready for the next rider.
   */
  class RiderKeypadController {
    constructor(StartList, RACE_LIMITS) {
      this.startList = StartList;
      this.digitKeys = DIGIT_KEYS;
      this.maxLength = String(RACE_LIMITS.MAX_RIDER_NUMBER).length;
      this.digits = '';
    }

    press(digit) {
      const isLeadingZero = this.digits === '' && digit === '0';
      if (isLeadingZero || this.digits.length >= this.maxLength) {
        return;
      }
      this.digits += digit;
    }

    backspace() {
      this.digits = this.digits.slice(0, -1);
    }

    submit() {
      const number = parseInt(this.digits, 10);
      if (!this.startList.isValidNumber(number)) {
        return;
      }
      this.digits = '';
      this.onSubmit({ number });
    }
  }

  RiderKeypadController.$inject = ['StartList', 'RACE_LIMITS'];

  angular.module('cyclocross.races').component('riderKeypad', {
    bindings: { onSubmit: '&' },
    controller: RiderKeypadController,
    template: `
      <div class="keypad" role="group" aria-label="Rider number keypad">
        <output class="keypad__display" ng-class="{ 'keypad__display--empty': !$ctrl.digits }" aria-live="polite">
          {{ $ctrl.digits ? '#' + $ctrl.digits : 'Rider #' }}
        </output>
        <div class="keypad__keys">
          <button type="button" class="keypad__key" ng-repeat="digit in $ctrl.digitKeys"
                  ng-click="$ctrl.press(digit)">{{ digit }}</button>
          <button type="button" class="keypad__key" aria-label="Delete last digit"
                  ng-disabled="!$ctrl.digits" ng-click="$ctrl.backspace()">&#9003;</button>
          <button type="button" class="keypad__key" ng-click="$ctrl.press('0')">0</button>
          <button type="button" class="keypad__key keypad__key--confirm" aria-label="Record pass"
                  ng-disabled="!$ctrl.digits" ng-click="$ctrl.submit()">&#10003;</button>
        </div>
      </div>`
  });
})();
