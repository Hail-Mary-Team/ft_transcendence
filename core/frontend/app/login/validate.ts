export type LoginValues = {
  email: string;
  password: string;
};

export type LoginErrors = {
  email?: string;
  password?: string;
};

const emailRegex =
  /^(?!\.)(?!.*\.\.)([a-z0-9_'+.-]*)[a-z0-9_+-]@([a-z0-9][a-z0-9-]*\.)+[a-z]{2,}$/i;

export function validateLogin(values: LoginValues): LoginErrors {
  const errors: LoginErrors = {};

  const email = values.email.trim().toLowerCase();
  const password = values.password;

  if (email === "") {
    errors.email = "Email is required";
  } else if (email.length > 254) {
    errors.email = "Email must be at most 254 characters";
  } else if (!emailRegex.test(email)) {
    errors.email = "Invalid email address";
  }

  if (password === "") {
    errors.password = "Password is required";
  } else if (password.length > 64) {
    errors.password = "Password must be at most 64 characters";
  }

  return errors;
}
