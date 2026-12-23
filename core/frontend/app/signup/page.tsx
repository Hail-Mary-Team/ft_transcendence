"use client";

import { useState, type FormEvent } from "react";
import styles from "./page.module.css";
import { validateSignup, type SignupErrors } from "./validate";

type SignupApiResponse = {
  id?: number;
  email?: string;
  username?: string;
  error?: string;
  fields?: {
    email?: string[];
    username?: string[];
    password?: string[];
  };
};

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [errors, setErrors] = useState<SignupErrors>({});
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const newErrors = validateSignup({
      email,
      username,
      password,
      confirmPassword,
    });
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      setIsError(true);
      setMessage("Please fix the errors below.");
      return;
    }

    setIsSubmitting(true);
    setIsError(false);
    setMessage("");

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          username: username.trim(),
          password,
        }),
      });

      const data: SignupApiResponse | null = await response
        .json()
        .catch(() => null);

      if (!response.ok) {
        const serverErrors: SignupErrors = {};
        if (data?.fields?.email?.[0]) serverErrors.email = data.fields.email[0];
        if (data?.fields?.username?.[0])
          serverErrors.username = data.fields.username[0];
        if (data?.fields?.password?.[0])
          serverErrors.password = data.fields.password[0];

        setErrors(serverErrors);
        setIsError(true);
        setMessage(data?.error ?? "Could not create account. Please try again.");
        return;
      }

      setErrors({});
      setIsError(false);
      setMessage(
        `Account created for ${data?.username ?? username.trim()}! You can now log in.`
      );
      setEmail("");
      setUsername("");
      setPassword("");
      setConfirmPassword("");
    } catch {
      setIsError(true);
      setMessage("Network error. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className={styles.page}>
      <form className={styles.card} onSubmit={handleSubmit} noValidate>
        <h1 className={styles.title}>Create your account</h1>

        <p className={styles.note}>
          We only use your data to run this site. You have the right to see,
          correct and delete your personal data, as provided by the data
          protection law that applies to you (in Morocco, Law 09-08).
        </p>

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
            disabled={isSubmitting}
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
          <label htmlFor="username">Username</label>
          <input
            id="username"
            name="username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            disabled={isSubmitting}
            aria-invalid={errors.username ? "true" : undefined}
            aria-describedby={errors.username ? "username-error" : undefined}
          />
          {errors.username && (
            <span id="username-error" className={styles.fieldError}>
              {errors.username}
            </span>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={isSubmitting}
            aria-invalid={errors.password ? "true" : undefined}
            aria-describedby={errors.password ? "password-error" : undefined}
          />
          {errors.password && (
            <span id="password-error" className={styles.fieldError}>
              {errors.password}
            </span>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor="confirmPassword">Confirm password</label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            disabled={isSubmitting}
            aria-invalid={errors.confirmPassword ? "true" : undefined}
            aria-describedby={
              errors.confirmPassword ? "confirmPassword-error" : undefined
            }
          />
          {errors.confirmPassword && (
            <span id="confirmPassword-error" className={styles.fieldError}>
              {errors.confirmPassword}
            </span>
          )}
        </div>

        <button
          className={styles.button}
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Creating account..." : "Sign up"}
        </button>
      </form>
    </main>
  );
}
