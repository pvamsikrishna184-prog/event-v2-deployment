export const PASSWORD_RULE_MESSAGE =
  'Password must be at least 8 characters long and include an uppercase letter, a number, and a special character.';

const PASSWORD_RULE_REGEX = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

export const isValidPassword = (password) =>
  typeof password === 'string' && PASSWORD_RULE_REGEX.test(password);
