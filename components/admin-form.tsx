"use client";

import { useActionState } from "react";
import { signIn, update } from "@/app/admin/actions";

export function LoginForm() {
  const [result, action, pending] = useActionState(signIn, {});
  return (
    <form action={action} className="admin-form form-panel">
      <label>
        Email
        <input type="email" name="email" autoComplete="username" required />
      </label>
      <label>
        Password
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          required
        />
      </label>
      {result.error && (
        <p className="form-error" role="alert">
          {result.error}
        </p>
      )}
      <button className="button" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
export function AdminForm({
  section,
  id,
  children,
  deletable,
  actionText = "Save",
}: {
  section: string;
  id?: string;
  children: React.ReactNode;
  deletable?: boolean;
  actionText?: string;
}) {
  const [result, action, pending] = useActionState(update, {});
  return (
    <form action={action} className="admin-form">
      <input type="hidden" name="section" value={section} />
      <input type="hidden" name="id" value={id ?? ""} />
      {children}
      <div className="detail-links">
        <button
          className="button small"
          name="operation"
          value="save"
          disabled={pending}
        >
          {pending ? "Saving…" : actionText}
        </button>
        {deletable && id && (
          <button
            className="button small outline"
            name="operation"
            value="delete"
            formNoValidate
            disabled={pending}
            onClick={(event) => {
              if (!window.confirm("Permanently delete this item?"))
                event.preventDefault();
            }}
          >
            Delete
          </button>
        )}
      </div>
      {result.error && (
        <p className="form-error" role="alert">
          {result.error}
        </p>
      )}
      {result.message && <p role="status">{result.message}</p>}
    </form>
  );
}
