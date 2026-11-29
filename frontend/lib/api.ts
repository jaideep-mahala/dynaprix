const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

export type PropertyInput = { name: string; city: string | null; country: string };
export type PropertyRecord = PropertyInput & { id: number; timezone: string };

export type BookingUploadValidation = {
  valid: boolean;
  columns: string[];
  row_count: number;
  errors: string[];
};

export async function validateBookingUpload(file: File): Promise<BookingUploadValidation> {
  const body = new FormData();
  body.append("file", file);
  const response = await fetch(`${API_BASE}/uploads/bookings/validate`, { method: "POST", body });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Upload validation failed (${response.status}).`);
  }
  return response.json() as Promise<BookingUploadValidation>;
}

export async function createProperty(property: PropertyInput): Promise<PropertyRecord> {
  const response = await fetch(`${API_BASE}/properties`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(property),
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Could not create property (${response.status}).`);
  }
  return response.json() as Promise<PropertyRecord>;
}
