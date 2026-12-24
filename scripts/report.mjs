import {simulateManaAge,storageCeilings} from './simulate.mjs';
console.log('Active: 2 clicks/s');console.table(simulateManaAge(2));
console.log('Idle after first hut');console.table(simulateManaAge(0));
console.log('Storage ceilings');console.table(storageCeilings());
