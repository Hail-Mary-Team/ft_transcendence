"use client";

import { useEffect, useState, type FormEvent } from "react";
import styles from "./page.module.css";
import { validateLogin, type LoginErrors } from "./validate";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [errors, setErrors] = useState<LoginErrors>({});
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("registered") === "1") {
      setIsError(false);
      setMessage("Account created! Please log in.");
    }
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const newErrors = validateLogin({ email, password });
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      setIsError(true);
      setMessage("Please fix the errors below.");
      return;
    }

    setIsError(false);
    setMessage("Everything looks good. Connecting to the login API comes next.");
  }

  return (
    <main className={styles.page}>
      <form className={styles.card} onSubmit={handleSubmit} noValidate>
        <h1 className={styles.title}>Log in</h1>

        <span
          className={`${styles.message} ${isError ? styles.error : styles.success}`}
          role="status"
          aria-live="polite"
        >
          {message}
        </span>

        <div className={styles.field}>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={errors.email ? "true" : undefined}
            aria-describedby={errors.email ? "email-error" : undefined}
          />
          {errors.email && (
            <span id="email-error" className={styles.fieldError}>
              {errors.email}
            </span>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-invalid={errors.password ? "true" : undefined}
            aria-describedby={errors.password ? "password-error" : undefined}
          />
          {errors.password && (
            <span id="password-error" className={styles.fieldError}>
              {errors.password}
            </span>
          )}
        </div>

        <button className={styles.button} type="submit">
          Log in
        </button>
      </form>
    </main>
  );
}
