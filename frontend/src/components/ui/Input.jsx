import { useId, useState } from "react";

const base =
  "w-full rounded-lg border bg-paper px-4 py-2.5 text-ink outline-none transition duration-200 placeholder:text-ink/55 focus:ring-4 disabled:bg-ink/10";

const tone = (error) =>
  error
    ? "border-brick focus:border-brick-deep focus:ring-brick/20"
    : "border-ink/20 hover:border-ink/40 focus:border-ink focus:ring-brick/20";

function Field({ id, label, error, hint, children }) {
  return (
    <div>
      {label && (
        <label htmlFor={id} className="mb-1 block text-sm font-medium text-ink/85">
          {label}
        </label>
      )}
      {children}
      {hint && !error && <p className="mt-1 text-xs text-ink/70">{hint}</p>}
      {error && (
        <p role="alert" className="mt-1 animate-fade-in text-sm text-brick-deep">
          {error}
        </p>
      )}
    </div>
  );
}

function Input({ label, error, hint, className = "", type = "text", ...props }) {
  const id = useId();
  const [reveal, setReveal] = useState(false);
  const isPassword = type === "password";

  return (
    <Field id={id} label={label} error={error} hint={hint}>
      <div className="relative">
        <input
          id={id}
          type={isPassword && reveal ? "text" : type}
          aria-invalid={Boolean(error)}
          className={`${base} ${tone(error)} ${isPassword ? "pr-16" : ""} ${className}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setReveal((value) => !value)}
            className="absolute inset-y-0 right-3 text-sm font-medium text-ink/70 transition hover:text-brick-deep"
          >
            {reveal ? "Ẩn" : "Hiện"}
          </button>
        )}
      </div>
    </Field>
  );
}

export function Select({ label, error, hint, className = "", children, ...props }) {
  const id = useId();

  return (
    <Field id={id} label={label} error={error} hint={hint}>
      <select
        id={id}
        aria-invalid={Boolean(error)}
        className={`${base} ${tone(error)} ${className}`}
        {...props}
      >
        {children}
      </select>
    </Field>
  );
}

export function Textarea({ label, error, hint, className = "", ...props }) {
  const id = useId();

  return (
    <Field id={id} label={label} error={error} hint={hint}>
      <textarea
        id={id}
        aria-invalid={Boolean(error)}
        className={`${base} ${tone(error)} ${className}`}
        {...props}
      />
    </Field>
  );
}

export default Input;
