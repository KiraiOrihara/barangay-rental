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

export const validateItem = ({ name, description, category, rate, quantity }) => {
  const errors = {};
  const numericRate = Number(rate);

  if (!name.trim()) errors.name = 'Enter the item name.';
  if (!description.trim()) errors.description = 'Enter a description.';
  if (!category) errors.category = 'Choose a category.';
  if (!Number.isFinite(numericRate) || numericRate <= 0) {
    errors.rate = 'Rate must be more than 0.';
  }
  if (quantity === '' || !Number.isInteger(Number(quantity)) || Number(quantity) < 0) {
    errors.quantity = 'Enter a whole number, 0 or more.';
  }

  return errors;
};