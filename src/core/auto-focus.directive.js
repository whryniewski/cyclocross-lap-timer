(function () {
  'use strict';

  /**
   * Focuses the element as soon as it is linked.
   *
   * The focus call is deliberately synchronous: iOS Safari only opens the on-screen keyboard
   * when `focus()` runs inside the user gesture that revealed the field, so deferring it
   * (e.g. with `$timeout`) would leave the keyboard closed.
   */
  function autoFocus() {
    return {
      restrict: 'A',
      link: (scope, element) => element[0].focus()
    };
  }

  angular.module('cyclocross.core').directive('autoFocus', autoFocus);
})();
