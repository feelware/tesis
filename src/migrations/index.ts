import * as migration_20261129_203040_initial from './20261129_203040_initial';

export const migrations = [
  {
    up: migration_20261129_203040_initial.up,
    down: migration_20261129_203040_initial.down,
    name: '20261129_203040_initial'
  },
];
