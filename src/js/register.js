import { validateRegister } from './validators.js';
import { showError } from './showError.js';

const form = document.querySelector('#register-form');
const result = document.querySelector('#register-result');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(form));
  const errors = validateRegister(values);

  form.querySelectorAll('input').forEach((input) => {
    showError(input, errors[input.name]);
  });

  if (Object.keys(errors).length > 0) {
    result.textContent = 'Fix the errors above before creating your account.';
    return;
  }

  try {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
      }),
    });
    const payload = await response.json();
    if (!response.ok) {
      result.textContent = payload.error
        ?? Object.values(payload.errors ?? {}).join(' ')
        ?? 'Could not create the account.';
      return;
    }

    result.textContent = 'Account created. You can now log in.';
    form.reset();
    form.querySelectorAll('.error').forEach((note) => {
      note.textContent = '';
    });
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    result.textContent = `Could not create the account: ${error.message}`;
  }
});