(function () {
  'use strict';

  class VibrateService {
    get isSupported() {
        return typeof window !== 'undefined' && 'vibrate' in navigator;
    }

    vibrate(pattern = 200) {
        if (!this.isSupported) {
            return false;
        }
        return navigator.vibrate(pattern);
    }

    stop() {
      if (this.isSupported) {
        navigator.vibrate(0);
      }
    }

  }
  angular.module('cyclocross.races').service('VibrateService', VibrateService);

})();