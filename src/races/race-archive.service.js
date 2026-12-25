(function () {
  'use strict';

  const STORAGE_KEY = 'cx_races_archive_v1';

  /** The oldest races are dropped beyond this, keeping the data within the storage quota. */
  const MAX_ARCHIVED_RACES = 200;

  /** Finished races, newest first. */
  class RaceArchive {
    constructor(StorageService, StartList) {
      this.storage = StorageService;
      this.startLists = StartList;
    }

    /** @returns {FinishedRace[]} */
    list() {
      const stored = this.storage.read(STORAGE_KEY, []);
      return Array.isArray(stored) ? stored.map((race) => this.withStartList(race)) : [];
    }

    /** @returns {FinishedRace|null} */
    find(id) {
      return this.list().find((race) => race.id === id) || null;
    }

    /** @param {FinishedRace} race */
    add(race) {
      this.storage.write(STORAGE_KEY, [race, ...this.list()].slice(0, MAX_ARCHIVED_RACES));
    }

    remove(id) {
      this.storage.write(STORAGE_KEY, this.list().filter((race) => race.id !== id));
    }

    /** Races archived by earlier versions only stored a rider count: numbers 1..count. */
    withStartList(race) {
      return Array.isArray(race.startList)
        ? race
        : Object.assign({}, race, { startList: this.startLists.upTo(race.riderCount) });
    }
  }

  RaceArchive.$inject = ['StorageService', 'StartList'];

  angular.module('cyclocross.races').service('RaceArchive', RaceArchive);
})();
