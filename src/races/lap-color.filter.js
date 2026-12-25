(function () {
  'use strict';

  const FREQUENCY = 0.024;
  const PHASE_SHIFT = 2; // offset between the red, green and blue sine waves
  const STEP = 255 * 5;  // spreads consecutive lap counts far apart on the colour wheel

  function channel(position, phase) {
    return Math.round(Math.sin(FREQUENCY * position + phase) * 127 + 128);
  }

  /** Maps a lap count to a colour, so riders on the same lap share a colour on the grid. */
  function lapColor() {
    return (lapCount) => {
      const position = lapCount * STEP;
      const [red, green, blue] = [0, PHASE_SHIFT, 2 * PHASE_SHIFT].map((phase) => channel(position, phase));
      return `rgb(${red},${green},${blue})`;
    };
  }

  angular.module('cyclocross.races').filter('lapColor', lapColor);
})();
