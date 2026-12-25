(function () {
  'use strict';

  /** Source of the current time. Injectable so time-dependent code can be tested with a fake clock. */
  class Clock {
    /** @returns {number} epoch milliseconds */
    now() {
      return Date.now();
    }
  }

  angular.module('cyclocross.core').service('Clock', Clock);
})();
