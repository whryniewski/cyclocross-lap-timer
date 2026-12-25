(function () {
  'use strict';

  /** Exposes a `TimeFormatter` method as a template filter. */
  function formatterFilter(method) {
    return ['TimeFormatter', (formatter) => (...args) => formatter[method](...args)];
  }

  angular.module('cyclocross.core')
    .filter('elapsed', formatterFilter('elapsed'))
    .filter('elapsedList', formatterFilter('elapsedList'))
    .filter('clockTime', formatterFilter('clockTime'))
    .filter('dateShort', formatterFilter('dateShort'))
    .filter('dateTime', formatterFilter('dateTime'));
})();
