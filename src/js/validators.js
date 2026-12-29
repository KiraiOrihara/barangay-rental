export const validateRegister = ({ fullName, email, password, confirmPassword }) => {
  const errors = {};

  if (!fullName.trim()) errors.fullName = 'Enter your full name.';
  if (!email.includes('@')) errors.email = 'Enter a valid email.';
  if (password.length < 8) errors.password = 'Use at least 8 characters.';
  if (confirmPassword !== password) errors.confirmPassword = 'Passwords do not match.';

  return errors;
};

export const validateLogin = ({ email, password }) => {
  const errors = {};

  if (!email.includes('@')) errors.email = 'Enter a valid email.';
  if (!password) errors.password = 'Enter your password.';

  return errors;
};