"use client";

import { FormEvent, useState } from "react";
import { validateBookingUpload } from "@/lib/api";

type Validation = { valid: boolean; row_count: number; errors: string[] };

export function UploadForm() {
  const [result, setResult] = useState<Validation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult(null);
    setError(null);
    const formData = new FormData(event.currentTarget);
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      setError("Choose a CSV file first.");
      return;
    }
    setBusy(true);
    try {
      setResult(await validateBookingUpload(file));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Upload validation failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <form className="form" onSubmit={submit}>
        <label>Booking CSV<input type="file" name="file" accept=".csv,text/csv" /></label>
        <button className="button" disabled={busy} type="submit">{busy ? "Validating..." : "Validate CSV"}</button>
      </form>
      {error && <p role="alert">{error}</p>}
      {result && <p role="status">{result.valid ? `Valid CSV: ${result.row_count} booking rows.` : result.errors.join(" ")}</p>}
    </>
  );
}
