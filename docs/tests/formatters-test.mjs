
import {
  formatTemperature,
  formatWindSpeed,
  formatDistance,
  formatDuration,
} from '../../src/utils/formatters.js';

console.log('=== TEST TEMPERATURE ===');
console.log(formatTemperature(12.6));
console.log(formatTemperature(25));
console.log(formatTemperature(-3));

console.log('\n=== TEST VENT ===');
console.log(formatWindSpeed(4.1));
console.log(formatWindSpeed(35));

console.log('\n=== TEST DISTANCE ===');
console.log(formatDistance(350));
console.log(formatDistance(1000));
console.log(formatDistance(2500));

console.log('\n=== TEST DUREE ===');
console.log(formatDuration(1500));
console.log(formatDuration(3600));
console.log(formatDuration(5400));

console.log('\n=== TEST DONNEES INVALIDES ===');
console.log(formatTemperature(null));
console.log(formatWindSpeed(-10));
console.log(formatDistance(-500));
console.log(formatDuration(undefined));
