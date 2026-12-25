(function () {
  'use strict';

  config.$inject = ['$compileProvider', '$locationProvider'];

  function config($compileProvider, $locationProvider) {
    // Debug info is only needed by dev tools such as Batarang; disabling it speeds up rendering.
    $compileProvider.debugInfoEnabled(false);
    // Links in templates are written as `#!/path`.
    $locationProvider.hashPrefix('!');
  }

  angular.module('cyclocross').config(config);
})();
