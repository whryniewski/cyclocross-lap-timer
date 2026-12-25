(function () {
  'use strict';

  /**
   * JSON wrapper around `localStorage` that never throws.
   * Storage can be unavailable (private mode) or full; the timer must keep working in memory
   * rather than crash, so failures are logged and reported through return values.
   */
  class StorageService {
    constructor($window, $log) {
      this.$window = $window;
      this.$log = $log;
    }

    /**
     * @param {string} key
     * @param {*} fallback value returned when the key is missing or unreadable
     */
    read(key, fallback) {
      try {
        const raw = this.$window.localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (error) {
        this.$log.error(`Cannot read "${key}" from storage`, error);
        return fallback;
      }
    }

    /** @returns {boolean} whether the value was stored */
    write(key, value) {
      try {
        this.$window.localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (error) {
        this.$log.error(`Cannot write "${key}" to storage`, error);
        return false;
      }
    }

    remove(key) {
      try {
        this.$window.localStorage.removeItem(key);
      } catch (error) {
        this.$log.error(`Cannot remove "${key}" from storage`, error);
      }
    }
  }

  StorageService.$inject = ['$window', '$log'];

  angular.module('cyclocross.core').service('StorageService', StorageService);
})();
