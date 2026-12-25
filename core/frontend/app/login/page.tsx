"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";
import { validateLogin, type LoginErrors } from "./validate";
import { useAuth } from "../context/AuthContext";

type LoginApiResponse = {
  user?: {
    id: number;
    email: string;
    username: string;
    createdAt: string;
  };
  error?: string;
  fields?: {
    email?: string[];
    password?: string[];
  };
};

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [errors, setErrors] = useState<LoginErrors>({});
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("registered") === "1") {
      setIsError(false);
      setMessage("Account created! Please log in.");
    }
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const newErrors = validateLogin({ email, password });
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
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data: LoginApiResponse | null = await response
        .json()
        .catch(() => null);

      if (!response.ok) {
        if (response.status === 401) {
          setErrors({});
          setIsError(true);
          setMessage("Invalid email or password.");
          setIsSubmitting(false);
          return;
        }

        if (response.status === 429) {
          setErrors({});
          setIsError(true);
          setMessage(
            "Too many login attempts. Please wait a few minutes and try again."
          );
          setIsSubmitting(false);
          return;
        }

        const serverErrors: LoginErrors = {};
        if (data?.fields?.email?.[0]) serverErrors.email = data.fields.email[0];
        if (data?.fields?.password?.[0])
          serverErrors.password = data.fields.password[0];

        setErrors(serverErrors);
        setIsError(true);
        setMessage(data?.error ?? "Could not log in. Please try again.");
        setIsSubmitting(false);
        return;
      }

      setErrors({});
      setIsError(false);
      await refreshUser();
      router.push("/marketplace");
    } catch {
      setIsError(true);
      setMessage("Network error. Please check your connection and try again.");
      setIsSubmitting(false);
    }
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
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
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

        <button
          className={styles.button}
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Logging in..." : "Log in"}
        </button>

        <p className={styles.switchText}>
          Don't have an account?{" "}
          <Link href="/signup" className={styles.switchLink}>
            Sign up
          </Link>
        </p>
      </form>
    </main>
  );
}
