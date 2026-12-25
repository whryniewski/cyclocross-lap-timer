(function () {
  'use strict';

  /**
   * Use cases for the race in progress. It owns the active `Race`, applies changes to it and
   * persists after each one, so a reload never loses a recorded pass.
   */
  class RaceService {
    constructor(Race, RaceRepository, RaceArchive, Clock) {
      this.Race = Race;
      this.repository = RaceRepository;
      this.archive = RaceArchive;
      this.clock = Clock;

      /** @type {Race|null} */
      this.activeRace = this.repository.load();
    }

    hasActiveRace() {
      return this.activeRace !== null;
    }

    /**
     * Starts a new race, replacing any unfinished one.
     * @param {number[]} riderNumbers the start list: numbers of the riders taking part
     * @returns {Race}
     */
    start(riderNumbers) {
      this.activeRace = this.Race.start(riderNumbers, this.clock.now());
      this.repository.save(this.activeRace);
      return this.activeRace;
    }

    /** Records the current time as a passing of the given rider. */
    recordPass(number) {
      const race = this.requireActiveRace();
      race.recordPass(number, this.clock.now());
      this.repository.save(race);
    }

    undo() {
      const race = this.requireActiveRace();
      if (race.undoLastPass(this.clock.now())) {
        this.repository.save(race);
      }
    }

    /**
     * Ends the race and moves it to the archive.
     * @returns {FinishedRace}
     */
    finish() {
      const finishedRace = this.requireActiveRace().toFinished(this.clock.now());
      this.archive.add(finishedRace);
      this.repository.clear();
      this.activeRace = null;
      return finishedRace;
    }

    requireActiveRace() {
      if (!this.activeRace) {
        throw new Error('No race is in progress');
      }
      return this.activeRace;
    }
  }

  RaceService.$inject = ['Race', 'RaceRepository', 'RaceArchive', 'Clock'];

  angular.module('cyclocross.races').service('RaceService', RaceService);
})();
