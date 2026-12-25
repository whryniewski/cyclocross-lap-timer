(function () {
  'use strict';

  const PLACEHOLDER = '--:--';

  function pad(value) {
    return String(value).padStart(2, '0');
  }

  /** Turns timestamps and durations into the strings shown in the UI and the CSV export. */
  class TimeFormatter {
    /**
     * Formats a duration as `m:ss.t` (tenths of a second), or `h:mm:ss` once it reaches an hour.
     * @param {number|null} milliseconds
     */
    elapsed(milliseconds) {
      if (!Number.isFinite(milliseconds)) {
        return PLACEHOLDER;
      }
      const duration = Math.max(0, milliseconds);
      const totalSeconds = Math.floor(duration / 1000);
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      if (hours > 0) {
        return `${hours}:${pad(minutes)}:${pad(seconds)}`;
      }
      const tenths = Math.floor((duration % 1000) / 100);
      return `${minutes}:${pad(seconds)}.${tenths}`;
    }

    /** @param {number[]} durations milliseconds */
    elapsedList(durations, separator = ', ') {
      return durations.map((duration) => this.elapsed(duration)).join(separator);
    }

    /** Wall-clock time of day, e.g. `14:03:27`. */
    clockTime(timestamp) {
      return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }

    /** Short date and time, e.g. `Oct 20, 14:03`. */
    dateShort(timestamp) {
      const date = new Date(timestamp);
      const day = date.toLocaleDateString([], { month: 'short', day: 'numeric' });
      const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      return `${day} ${time}`;
    }

    dateTime(timestamp) {
      return new Date(timestamp).toLocaleString();
    }
  }

  angular.module('cyclocross.core').service('TimeFormatter', TimeFormatter);
})();
