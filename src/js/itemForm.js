import { validateItem } from './validators.js';
import { showError } from './showError.js';

const form = document.querySelector('#item-form');
const result = document.querySelector('#save-result');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(form));
  const errors = validateItem(values);

  form.querySelectorAll('input, textarea').forEach((field) => {
    showError(field, errors[field.name]);
  });
  showError(form.querySelector('select[name="category"]'), errors.category);

  if (Object.keys(errors).length > 0) {
    result.textContent = 'Fix the errors above before saving.';
    return;
  }

  try {
    const response = await fetch('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...values,
        rate: Number(values.rate),
        quantity: Number(values.quantity),
      }),
    });
    const payload = await response.json();

    if (!response.ok) {
      result.replaceChildren();
      result.append(document.createTextNode(
        payload.error ?? Object.values(payload.errors ?? {}).join(' '),
      ));
      if (response.status === 401) {
        result.append(document.createTextNode(' '));
        const loginLink = document.createElement('a');
        loginLink.href = 'login.html';
        loginLink.textContent = 'Log in';
        result.append(loginLink);
      }
      return;
    }

    result.textContent = `${payload.name} was added to the equipment list.`;
    form.reset();
    form.querySelectorAll('.error').forEach((note) => {
      note.textContent = '';
    });
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    result.textContent = `Could not save the item: ${error.message}`;
  }
});