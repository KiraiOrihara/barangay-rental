const checkbox = document.querySelector('#showPassword');
const passwordFields = document.querySelectorAll('input[type="password"]');

checkbox.addEventListener('change', () => {
  passwordFields.forEach((field) => {
    field.type = checkbox.checked ? 'text' : 'password';
  });
});
