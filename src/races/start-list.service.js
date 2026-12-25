(function () {
  'use strict';

  /**
   * Helpers for start lists: the rider numbers taking part in a race, kept sorted and without
   * duplicates. Stateless, so they are shared by the setup screen, the model and the archive.
   */
  class StartList {
    constructor(RACE_LIMITS) {
      this.limits = RACE_LIMITS;
    }

    isValidNumber(value) {
      return Number.isInteger(value)
        && value >= this.limits.MIN_RIDER_NUMBER
        && value <= this.limits.MAX_RIDER_NUMBER;
    }

    /** @returns {number[]} every number from `from` to `to`, inclusive */
    range(from, to) {
      if (!this.isValidNumber(from) || !this.isValidNumber(to) || from > to) {
        throw new RangeError(`Invalid rider range: ${from}-${to}`);
      }
      return Array.from({ length: to - from + 1 }, (_, index) => from + index);
    }

    /** `1..count`: how races saved by earlier versions described their riders. */
    upTo(count) {
      return this.range(this.limits.MIN_RIDER_NUMBER, count);
    }

    /**
     * @param {number[]} numbers
     * @returns {number[]} sorted, without duplicates
     * @throws {RangeError} when a number is not a valid rider number
     */
    normalize(numbers) {
      const invalid = numbers.find((number) => !this.isValidNumber(number));
      if (invalid !== undefined) {
        throw new RangeError(`Invalid rider number: ${invalid}`);
      }
      return Array.from(new Set(numbers)).sort((a, b) => a - b);
    }
  }

  StartList.$inject = ['RACE_LIMITS'];

  angular.module('cyclocross.races').service('StartList', StartList);
})();
