import { computeRentalFee, formatPeso } from './js/logic.js';

const fee = computeRentalFee(500, 2, 3);
console.log(formatPeso(fee));

try {
  computeRentalFee(500, 0, 3);
} catch (error) {
  console.log(error.message);
}