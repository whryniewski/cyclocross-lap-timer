(function () {
  'use strict';

  /**
   * Route guards keep the URL consistent with the app state:
   * a race in progress always owns the screen, and the race screen needs a race.
   * A rejected guard carries the path to redirect to.
   */
  const requireNoActiveRace = ['$q', 'RaceService', 'ROUTES', ($q, RaceService, ROUTES) =>
    RaceService.hasActiveRace() ? $q.reject({ redirectTo: ROUTES.race }) : true];

  const requireActiveRace = ['$q', 'RaceService', 'ROUTES', ($q, RaceService, ROUTES) =>
    RaceService.hasActiveRace() ? true : $q.reject({ redirectTo: ROUTES.start })];

  /** ngRoute has no `component` option, so each screen is mounted through its element tag. */
  function screen(tag, guard) {
    return { template: `<${tag}></${tag}>`, resolve: { guard } };
  }

  routes.$inject = ['$routeProvider', 'ROUTES'];

  function routes($routeProvider, ROUTES) {
    $routeProvider
      .when(ROUTES.start, screen('start-menu', requireNoActiveRace))
      .when(ROUTES.newRace, screen('race-setup', requireNoActiveRace))
      .when(ROUTES.races, screen('previous-races', requireNoActiveRace))
      .when(ROUTES.reportPattern, screen('race-report', requireNoActiveRace))
      .when(ROUTES.race, screen('race-screen', requireActiveRace))
      .otherwise({ redirectTo: ROUTES.start });
  }

  redirectRejectedRoutes.$inject = ['$rootScope', '$location'];

  function redirectRejectedRoutes($rootScope, $location) {
    $rootScope.$on('$routeChangeError', (event, current, previous, rejection) => {
      if (rejection && rejection.redirectTo) {
        $location.path(rejection.redirectTo).search({}).replace();
      }
    });
  }

  angular.module('cyclocross')
    .config(routes)
    .run(redirectRejectedRoutes);
})();
