"use client";

import { FormEvent, useState } from "react";
import { UploadForm } from "@/components/UploadForm";
import { createProperty } from "@/lib/api";

export default function OnboardingPage() {
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submitProperty(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    const form = event.currentTarget;
    const formData = new FormData(form);
    setBusy(true);
    try {
      const property = await createProperty({
        name: String(formData.get("name") ?? ""),
        city: String(formData.get("city") ?? "") || null,
        country: String(formData.get("country") ?? "IN"),
      });
      setMessage(`Property “${property.name}” created.`);
      form.reset();
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "Could not save the property.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="eyebrow">First steps</div>
      <h1>Set up your property</h1>
      <p>Add your hotel details and validate a booking export. Upload validation does not save the file.</p>
      <section className="panel">
        <form className="form" onSubmit={submitProperty}>
          <label>Property name<input name="name" placeholder="e.g. The Palm House" /></label>
          <label>City<input name="city" placeholder="City" /></label>
          <label>Country code<input name="country" defaultValue="IN" maxLength={2} /></label>
          <button className="button" disabled={busy} type="submit">{busy ? "Saving..." : "Save property"}</button>
        </form>
        {message && <p role="status">{message}</p>}
      </section>
      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Validate a booking export</h2>
        <UploadForm />
      </section>
    </>
  );
}
