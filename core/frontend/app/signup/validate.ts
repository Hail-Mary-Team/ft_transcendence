export type SignupValues = {
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
};

export type SignupErrors = {
  email?: string;
  username?: string;
  password?: string;
  confirmPassword?: string;
};

const emailRegex =
  /^(?!\.)(?!.*\.\.)([a-z0-9_'+.-]*)[a-z0-9_+-]@([a-z0-9][a-z0-9-]*\.)+[a-z]{2,}$/i;

export function validateSignup(values: SignupValues): SignupErrors {
  const errors: SignupErrors = {};

  const email = values.email.trim().toLowerCase();
  const username = values.username.trim();
  const password = values.password;

  if (email === "") {
    errors.email = "Email is required";
  } else if (!emailRegex.test(email)) {
    errors.email = "Invalid email address";
  }

  if (username === "") {
    errors.username = "Username is required";
  } else if (username.length < 3) {
    errors.username = "Username must be at least 3 characters";
  } else if (username.length > 20) {
    errors.username = "Username must be at most 20 characters";
  } else if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    errors.username = "Username can only contain letters, numbers and _";
  }

  if (password === "") {
    errors.password = "Password is required";
  } else if (password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  } else if (password.length > 64) {
    errors.password = "Password must be at most 64 characters";
  } else if (!/[a-zA-Z]/.test(password)) {
    errors.password = "Password must contain a letter";
  } else if (!/[0-9]/.test(password)) {
    errors.password = "Password must contain a number";
  }

  if (values.confirmPassword === "") {
    errors.confirmPassword = "Please confirm your password";
  } else if (values.confirmPassword !== password) {
    errors.confirmPassword = "Passwords do not match";
  }

  return errors;
}
