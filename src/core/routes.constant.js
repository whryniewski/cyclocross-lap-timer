(function () {
  'use strict';

  /**
   * Single source of truth for application URLs (paths are relative to the `#!` hash prefix).
   * Templates build links from these via `ng-href="#!{{ $ctrl.routes.x }}"`.
   */
  const ROUTES = Object.freeze({
    start: '/',
    newRace: '/new',
    race: '/race',
    races: '/races',
    reportPattern: '/races/:id',
    report: (id) => `/races/${id}`,
    /** Query-string marker telling the report screen it was opened right after finishing a race. */
    afterFinishSearch: Object.freeze({ from: 'finish' })
  });

  angular.module('cyclocross.core').constant('ROUTES', ROUTES);
})();
