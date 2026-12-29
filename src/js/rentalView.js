import { formatPeso } from './logic.js';

const form = document.querySelector('#rental-form');
const result = document.querySelector('#rental-result');

export const getRentalDetails = () => ({
  rate: Number(form.dataset.rate),
  available: Number(form.dataset.available),
  quantity: Number(form.elements.quantity.value),
  days: Number(form.elements.days.value),
});

export const onRentalSubmit = (handler) => {
  form.addEventListener('submit', handler);
};

export const onRentalInput = (handler) => {
  form.addEventListener('input', handler);
};

export const showEstimate = (fee) => {
  result.textContent = `Estimated rental fee: ${formatPeso(fee)}`;
};

export const showMessage = (message) => {
  result.textContent = message;
};

export const showPrompt = () => {
  showMessage('Enter the quantity and rental days to see an estimate.');
};
