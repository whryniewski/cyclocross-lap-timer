(function () {
  'use strict';

  const STORAGE_KEY = 'cx_current_race_v1';

  /** Persists the race in progress so it survives page reloads and crashes. */
  class RaceRepository {
    constructor(StorageService, Race) {
      this.storage = StorageService;
      this.Race = Race;
    }

    /** @returns {Race|null} */
    load() {
      return this.Race.fromStorage(this.storage.read(STORAGE_KEY, null));
    }

    save(race) {
      this.storage.write(STORAGE_KEY, race);
    }

    clear() {
      this.storage.remove(STORAGE_KEY);
    }
  }

  RaceRepository.$inject = ['StorageService', 'Race'];

  angular.module('cyclocross.races').service('RaceRepository', RaceRepository);
})();
