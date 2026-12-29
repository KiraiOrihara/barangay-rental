export const computeRentalFee = (rate, quantity, days) => {
  if (!Number.isFinite(rate) || rate <= 0) {
    throw new Error('Rate must be more than 0.');
  }
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error('Quantity must be a whole number, at least 1.');
  }
  if (!Number.isInteger(days) || days < 1) {
    throw new Error('Days must be a whole number, at least 1.');
  }

  return rate * quantity * days;
};

export const formatPeso = (amount) => {
  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error('Amount must be 0 or more.');
  }

  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
  }).format(amount);
};