import { validateLogin } from './validators.js';
import { showError } from './showError.js';

const form = document.querySelector('#login-form');
const result = document.querySelector('#login-result');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(form));
  const errors = validateLogin(values);

  form.querySelectorAll('input').forEach((input) => {
    showError(input, errors[input.name]);
  });

  if (Object.keys(errors).length > 0) {
    result.textContent = 'Fix the errors above before logging in.';
    return;
  }

  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    });
    const payload = await response.json();
    if (!response.ok) {
      result.textContent = payload.error ?? 'Could not log in.';
      return;
    }

    result.textContent = `Welcome, ${payload.user.fullName}.`;
    window.location.assign('index.html');
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    result.textContent = `Could not log in: ${error.message}`;
  }
});