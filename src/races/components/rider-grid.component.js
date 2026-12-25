(function () {
  'use strict';

  /**
   * One button per rider, in the order given. Presentational: it only reports which rider was
   * selected, and the parent decides what that means.
   */
  angular.module('cyclocross.races').component('riderGrid', {
    bindings: {
      riders: '<',
      passCounts: '<',
      onSelect: '&'
    },
    template: `
      <div class="riders-grid">
        <button type="button" class="rider-btn"
                ng-repeat="number in $ctrl.riders track by number"
                ng-click="$ctrl.onSelect({ number: number })">
          <span class="rider-btn__number">#{{ number }}</span>
          <span class="badge" ng-class="{ 'badge--empty': !$ctrl.passCounts[number] }"
                ng-style="{ background: $ctrl.passCounts[number] ? ($ctrl.passCounts[number] | lapColor) : null }">
            {{ $ctrl.passCounts[number] || 0 }}
          </span>
        </button>
      </div>`
  });
})();
