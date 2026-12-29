import { validateRegister } from './validators.js';
import { showError } from './showError.js';

const form = document.querySelector('#register-form');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(form));
  const errors = validateRegister(values);

  form.querySelectorAll('input').forEach((input) => {
    showError(input, errors[input.name]);
  });
});