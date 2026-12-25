(function () {
  'use strict';

  /**
   * Modal confirmation. Render it conditionally (`ng-if`) and react to the two callbacks.
   *
   * <confirm-dialog heading="Delete?" message="This cannot be undone." confirm-label="Delete"
   *                 on-confirm="$ctrl.delete()" on-cancel="$ctrl.close()"></confirm-dialog>
   */
  angular.module('cyclocross.core').component('confirmDialog', {
    bindings: {
      heading: '@',
      message: '@',
      confirmLabel: '@',
      onConfirm: '&',
      onCancel: '&'
    },
    template: `
      <div class="modal-overlay">
        <div class="modal-box" role="alertdialog" aria-modal="true"
             aria-labelledby="confirm-dialog-heading" aria-describedby="confirm-dialog-message">
          <h2 id="confirm-dialog-heading">{{ $ctrl.heading }}</h2>
          <p class="sub" id="confirm-dialog-message">{{ $ctrl.message }}</p>
          <div class="modal-actions">
            <button type="button" class="btn btn--secondary" ng-click="$ctrl.onCancel()">Cancel</button>
            <button type="button" class="btn btn--danger" ng-click="$ctrl.onConfirm()">{{ $ctrl.confirmLabel }}</button>
          </div>
        </div>
      </div>`
  });
})();
