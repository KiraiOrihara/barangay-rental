import { computeRentalFee } from './logic.js';

export const calculateRentalFee = ({ rate, quantity, days, available }) => {
  if (!Number.isInteger(available) || available < 0) {
    throw new Error('Available quantity must be a whole number, 0 or more.');
  }
  if (quantity > available) {
    throw new Error(`Only ${available} units are available.`);
  }

  return computeRentalFee(rate, quantity, days);
};
