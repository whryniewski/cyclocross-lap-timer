(function () {
  'use strict';

  /** Undo steps kept per race; bounds the size of the persisted race. */
  const MAX_UNDO_STEPS = 1000;

  /**
   * Kinds of `Race#lastAction`. `PASS` keeps the value `'tap'` that earlier versions persisted,
   * so a race saved by them still loads.
   */
  const LastAction = Object.freeze({ PASS: 'tap', UNDO: 'undo' });

  /**
   * @typedef {Object} Pass
   * @property {number} number rider number
   * @property {number} time   epoch milliseconds
   */

  /**
   * @typedef {Object} FinishedRace  what the archive stores and the report is built from
   * @property {string} id
   * @property {number[]} startList  rider numbers that were on the start list
   * @property {number} riderCount   size of the start list
   * @property {number} startTime
   * @property {number} endTime
   * @property {Pass[]} passes       in chronological order
   */

  function isPositiveInteger(value) {
    return Number.isInteger(value) && value > 0;
  }

  function isUndoStep(step) {
    return Boolean(step) && isPositiveInteger(step.number) && Number.isInteger(step.previousIndex);
  }

  function countPasses(passes) {
    return passes.reduce((counts, { number }) => {
      counts[number] = (counts[number] || 0) + 1;
      return counts;
    }, {});
  }

  function generateId(startTime) {
    return `r_${startTime.toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function createRace(StartList) {
    /**
     * A race in progress.
     *
     * `order` holds the rider numbers in button order: initially the start list, and every rider
     * who passes moves to the end, so the riders expected next are always at the front.
     */
    class Race {
      constructor({ id, startList, startTime, order, passes = [], history = [], lastAction = null }) {
        this.id = id;
        this.startList = startList;
        this.startTime = startTime;
        this.order = order;
        this.passes = passes;
        /**
         * One entry per recent pass, newest last. Each stores where the rider's button was before
         * the pass, which is all that is needed to revert it (a full snapshot per tap would make
         * the persisted race grow quadratically).
         */
        this.history = history;
        this.lastAction = lastAction;
        /** Derived from `passes` and not persisted; lets views read a rider's lap count in O(1). */
        this.passCounts = countPasses(passes);
      }

      /**
       * Starts a race with exactly the riders on the start list.
       * @param {number[]} riderNumbers
       * @throws {RangeError} when a number is invalid or the list is empty
       */
      static start(riderNumbers, startTime) {
        const startList = StartList.normalize(riderNumbers);
        if (startList.length === 0) {
          throw new RangeError('A race needs at least one rider');
        }
        return new Race({ id: generateId(startTime), startList, startTime, order: startList.slice() });
      }

      /**
       * Rebuilds a race from persisted data.
       * @returns {Race|null} null when the data is missing or malformed
       */
      static fromStorage(stored) {
        const hasStartList = Boolean(stored) && (Array.isArray(stored.startList) || isPositiveInteger(stored.riderCount));
        const isValid = hasStartList && Array.isArray(stored.order) && Array.isArray(stored.passes);
        if (!isValid) {
          return null;
        }
        // Races saved by earlier versions only knew how many riders there were: numbers 1..count.
        const startList = Array.isArray(stored.startList) ? stored.startList : StartList.upTo(stored.riderCount);
        // Those versions also stored a full snapshot per undo step; such steps cannot be replayed,
        // so they are dropped. Only undo for passes recorded before the upgrade is lost.
        const history = Array.isArray(stored.history) ? stored.history.filter(isUndoStep) : [];
        return new Race(Object.assign({}, stored, { startList, history }));
      }

      get riderCount() {
        return this.startList.length;
      }

      get canUndo() {
        return this.history.length > 0;
      }

      /** @returns {number} laps recorded for the rider */
      passCount(number) {
        return this.passCounts[number] || 0;
      }

      /**
       * Records that a rider passed at `time` and moves the rider's button to the end.
       * Numbers that are not on the start list are accepted (late entries) and get a button too.
       */
      recordPass(number, time) {
        if (!isPositiveInteger(number)) {
          throw new RangeError(`Invalid rider number: ${number}`);
        }
        const previousIndex = this.order.indexOf(number);
        if (previousIndex !== -1) {
          this.order.splice(previousIndex, 1);
        }
        this.order.push(number);
        this.passes.push({ number, time });
        this.passCounts[number] = this.passCount(number) + 1;

        this.history.push({ number, previousIndex });
        if (this.history.length > MAX_UNDO_STEPS) {
          this.history.shift();
        }
        this.lastAction = { type: LastAction.PASS, number, time };
      }

      /**
       * Reverts the most recent pass. The latest history step always belongs to the latest pass,
       * and its rider's button is at the end of `order`, because every later pass was undone first.
       * @returns {boolean} false when there is nothing to undo
       */
      undoLastPass(time) {
        const step = this.history.pop();
        if (!step) {
          return false;
        }
        this.passes.pop();
        this.passCounts[step.number] -= 1;
        this.order.pop();
        if (step.previousIndex !== -1) {
          this.order.splice(step.previousIndex, 0, step.number);
        }
        this.lastAction = { type: LastAction.UNDO, time };
        return true;
      }

      /** @returns {FinishedRace} */
      toFinished(endTime) {
        return {
          id: this.id,
          startList: this.startList.slice(),
          riderCount: this.riderCount,
          startTime: this.startTime,
          endTime,
          passes: this.passes.slice()
        };
      }

      /** Persisted shape; derived fields such as `passCounts` are left out. */
      toJSON() {
        const { id, startList, startTime, order, passes, history, lastAction } = this;
        return { id, startList, startTime, order, passes, history, lastAction };
      }
    }

    Race.LastAction = LastAction;
    return Race;
  }

  angular.module('cyclocross.races').factory('Race', ['StartList', createRace]);
})();
