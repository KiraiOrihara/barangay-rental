import { validateItem } from './validators.js';
import { showError } from './showError.js';

const form = document.querySelector('#item-form');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const errors = validateItem(Object.fromEntries(new FormData(form)));

  form.querySelectorAll('input, textarea').forEach((field) => {
    showError(field, errors[field.name]);
  });
});