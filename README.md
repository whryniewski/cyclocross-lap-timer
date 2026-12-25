# Cyclocross Lap Timer (AngularJS)

Records rider passes during a cyclocross race, ranks the riders and keeps every race on the device.
Works fully offline: AngularJS is bundled in `vendor/`, and data lives in `localStorage`.

## Running

* **Folder:** serve or open `index.html`.
* **Single file (for a phone):** `npm run build` (or `node scripts/build-single-file.js`) writes
  `dist/cyclocross-lap-timer.html` with CSS and scripts inlined. Copy that one file to the device.

No build step is needed for development; there are no dependencies besides the two vendored files.

## Structure

```
index.html                     script order = dependency order
css/styles.css                 design tokens, then one section per area
vendor/                        angular 1.8.3, angular-route 1.8.3
src/
  core/                        generic, race-agnostic building blocks
    storage.service.js         JSON localStorage wrapper that never throws
    time-formatter.service.js  + time.filters.js  (elapsed, dateShort, ...)
    file-downloader.service.js saves text as a file
    confirm-dialog.component.js, auto-focus.directive.js
    clock.service.js           injectable Date.now()
    routes.constant.js         every URL in one place
  races/
    race.model.js              Race: passes, button order, undo (pure logic)
    start-list.service.js      sorted, duplicate-free rider numbers
    race-repository.service.js race in progress  -> localStorage
    race-archive.service.js    finished races    -> localStorage
    race.service.js            use cases: start / recordPass / undo / finish
    report.service.js          finishing order + CSV
    components/                one file per screen or widget (incl. rider-keypad, custom-entry)
  app/                         module, config, routes + guards, start menu
scripts/build-single-file.js   single-file bundler
```

## Design notes

* **Layers:** components only talk to services; services own the logic; `Race` has no Angular
  dependency apart from being registered as a constant, so it is easy to unit test.
* **Components** use `controllerAs` (`$ctrl`), one-way (`<`) bindings and `&` callbacks.
  `rider-grid`, `custom-entry`, `confirm-dialog` and `race-clock` are presentational/reusable.
* **Strict DI** (`ng-strict-di`): every injectable is annotated with `$inject`, so the code survives minification.
* **Templates are inline** (`template:` strings) because `templateUrl` is blocked by browsers on `file://`.
* **Routing** (`ngRoute`, hash URLs): a race in progress owns the app. Route guards send you to
  `#!/race` while one exists, and away from it when none does, so a reload or back button can never
  start a second race over an unfinished one.
* **Start list:** a race has exactly the riders entered on the setup screen (single numbers or
  ranges). Late entries typed on the race screen still work and appear in the report.
  Races and archives saved before start lists existed are read as riders `1..count`.
* **Storage keys** are unchanged from the previous version (`cx_current_race_v1`,
  `cx_races_archive_v1`), so existing races and archives keep working.
* AngularJS reached end of life in January 2022 and gets no security fixes. That is acceptable for a
  self-contained offline tool that renders no user-supplied HTML; migrating later is easier with this
  component-based structure.
