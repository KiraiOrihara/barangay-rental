export const showError = (input, message = '') => {
  let note = input.parentElement.querySelector('.error');
  if (!note) {
    note = document.createElement('small');
    note.className = 'error';
    input.after(note);
  }
  note.textContent = message;
};