(function () {
  'use strict';

  /** How long the temporary object URL stays valid; the browser needs a moment to start the download. */
  const REVOKE_DELAY_MS = 1000;

  /** Saves generated text as a file on the user's device. Works offline. */
  class FileDownloader {
    constructor($window, $document, $timeout) {
      this.$window = $window;
      this.document = $document[0];
      this.$timeout = $timeout;
    }

    /**
     * @param {string} filename
     * @param {string} text
     * @param {string} mimeType e.g. `text/csv;charset=utf-8;`
     */
    saveText(filename, text, mimeType) {
      const url = this.$window.URL.createObjectURL(new this.$window.Blob([text], { type: mimeType }));
      const link = this.document.createElement('a');
      link.href = url;
      link.download = filename;

      this.document.body.appendChild(link);
      link.click();
      this.document.body.removeChild(link);

      this.$timeout(() => this.$window.URL.revokeObjectURL(url), REVOKE_DELAY_MS, false);
    }
  }

  FileDownloader.$inject = ['$window', '$document', '$timeout'];

  angular.module('cyclocross.core').service('FileDownloader', FileDownloader);
})();
