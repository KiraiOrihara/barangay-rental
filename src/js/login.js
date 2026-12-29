import { validateLogin } from './validators.js';
import { showError } from './showError.js';

const form = document.querySelector('#login-form');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const errors = validateLogin(Object.fromEntries(new FormData(form)));

  form.querySelectorAll('input').forEach((input) => {
    showError(input, errors[input.name]);
  });
});