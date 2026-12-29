import { validateRegister } from './validators.js';

const form = document.querySelector('#register-form');

const showError = (input, message = '') => {
  let note = input.parentElement.querySelector('.error');
  if (!note) {
    note = document.createElement('small');
    note.className = 'error';
    input.after(note);
  }
  note.textContent = message;
};

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(form));
  const errors = validateRegister(values);

  form.querySelectorAll('input').forEach((input) => {
    showError(input, errors[input.name]);
  });
});