"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Plus,
  ShieldCheck,
  Trash2,
  TrendingUp,
  Upload,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Field, Input, Select } from "@/components/ui/Input";
import { property } from "@/lib/mock/property";
import { uid } from "@/lib/format";
import { cn } from "@/lib/cn";

const STEPS = ["Property", "Room types", "Prices", "Bookings", "Competitors"];

interface RoomRow {
  id: string;
  name: string;
  rooms: string;
  baseRate: string;
  maxGuests: string;
}

interface CompetitorRow {
  id: string;
  name: string;
  stars: string;
}

const ISSUES = [
  { issue: "Check-out before check-in", rows: 8, action: "Fixed" },
  { issue: "Rate of zero", rows: 5, action: "Fixed" },
  { issue: "Missing check-in date", rows: 8, action: "Fixed" },
  { issue: "Duplicate booking", rows: 9, action: "Rejected" },
  { issue: "Overlapping stay", rows: 3, action: "Rejected" },
];

export function OnboardingWizard() {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);

  const [propertyForm, setPropertyForm] = useState({
    name: property.name,
    city: property.city,
    state: property.state,
    starLevel: String(property.starLevel),
    address: property.address,
  });

  const [rooms, setRooms] = useState<RoomRow[]>(() =>
    property.roomTypes.map((room) => ({
      id: room.id,
      name: room.name,
      rooms: String(room.rooms),
      baseRate: String(room.baseRate),
      maxGuests: String(room.maxGuests),
    })),
  );

  const [floors, setFloors] = useState<
    Record<string, { floor: string; ceiling: string }>
  >(() =>
    Object.fromEntries(
      property.roomTypes.map((room) => [
        room.id,
        { floor: String(room.floor), ceiling: String(room.ceiling) },
      ]),
    ),
  );

  const [competitors, setCompetitors] = useState<CompetitorRow[]>([
    { id: "c1", name: "Rajmahal Palace", stars: "5" },
    { id: "c2", name: "Hotel Pearl Vista", stars: "4" },
    { id: "c3", name: "Samode Haveli", stars: "4" },
  ]);

  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const addRoom = () => {
    const id = uid("room");
    setRooms((current) => [
      ...current,
      { id, name: "", rooms: "1", baseRate: "3000", maxGuests: "2" },
    ]);
    setFloors((current) => ({
      ...current,
      [id]: { floor: "2000", ceiling: "6000" },
    }));
  };

  const removeRoom = (id: string) => {
    setRooms((current) => current.filter((room) => room.id !== id));
    setFloors((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
  };

  const updateRoom = (id: string, field: keyof RoomRow, value: string) => {
    setRooms((current) =>
      current.map((room) =>
        room.id === id ? { ...room, [field]: value } : room,
      ),
    );
  };

  const updateFloor = (
    id: string,
    field: "floor" | "ceiling",
    value: string,
  ) => {
    setFloors((current) => ({
      ...current,
      [id]: { ...(current[id] ?? { floor: "", ceiling: "" }), [field]: value },
    }));
  };

  const addCompetitor = () => {
    if (competitors.length >= 5) return;
    setCompetitors((current) => [
      ...current,
      { id: uid("comp"), name: "", stars: "4" },
    ]);
  };

  const updateCompetitor = (
    id: string,
    field: keyof CompetitorRow,
    value: string,
  ) => {
    setCompetitors((current) =>
      current.map((competitor) =>
        competitor.id === id
          ? { ...competitor, [field]: value }
          : competitor,
      ),
    );
  };

  const removeCompetitor = (id: string) => {
    setCompetitors((current) =>
      current.filter((competitor) => competitor.id !== id),
    );
  };

  const canProceed = (() => {
    switch (step) {
      case 0:
        return (
          propertyForm.name.trim() !== "" && propertyForm.city.trim() !== ""
        );
      case 1:
        return (
          rooms.length > 0 &&
          rooms.every(
            (room) =>
              room.name.trim() !== "" &&
              Number(room.rooms) > 0 &&
              Number(room.baseRate) > 0,
          )
        );
      case 2:
        return rooms.every((room) => {
          const floor = floors[room.id];
          return (
            floor &&
            Number(floor.floor) > 0 &&
            Number(floor.ceiling) > Number(floor.floor)
          );
        });
      case 4:
        return (
          competitors.length >= 3 &&
          competitors.every((competitor) => competitor.name.trim() !== "")
        );
      default:
        return true;
    }
  })();

  const next = () => {
    if (step < STEPS.length - 1 && canProceed) setStep(step + 1);
  };

  const back = () => setStep((current) => Math.max(0, current - 1));

  const handleFile = (file: File | undefined) => {
    if (file) setUploadedFile(file.name);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <Link
            href="/calendar"
            className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 shadow-sm">
              <TrendingUp className="h-4 w-4 text-white" />
            </span>
            <span className="text-base font-semibold tracking-tight text-slate-900">
              dynaprix
            </span>
          </Link>
          <Link
            href="/calendar"
            className="text-sm font-medium text-slate-500 transition hover:text-slate-900"
          >
            Exit setup
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:py-10">
        {done ? (
          <div className="mx-auto max-w-md py-12 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h1 className="mt-5 text-2xl font-semibold tracking-tight text-slate-900">
              You&apos;re all set
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Your property is ready. Start reviewing price suggestions on the
              pricing calendar.
            </p>
            <Link
              href="/calendar"
              className={cn(buttonClasses("primary", "lg"), "mt-6")}
            >
              Go to Pricing Calendar
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <>
            <div className="text-center">
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                Set up your property
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Five quick steps. Everything stays on this device for the demo.
              </p>
            </div>

            <div className="mx-auto mt-6 max-w-3xl">
              <ol className="grid grid-cols-5 gap-2">
                {STEPS.map((label, index) => {
                  const complete = index < step;
                  const current = index === step;
                  return (
                    <li
                      key={label}
                      className="flex flex-col items-center gap-1.5 text-center"
                    >
                      <span
                        className={cn(
                          "flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ring-1 transition",
                          complete
                            ? "bg-indigo-600 text-white ring-indigo-600"
                            : current
                              ? "bg-white text-indigo-600 ring-2 ring-indigo-500"
                              : "bg-white text-slate-400 ring-slate-200",
                        )}
                      >
                        {complete ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          index + 1
                        )}
                      </span>
                      <span
                        className={cn(
                          "text-[9px] font-medium leading-tight sm:text-[11px]",
                          current
                            ? "text-slate-900"
                            : complete
                              ? "text-slate-600"
                              : "text-slate-400",
                        )}
                      >
                        {label}
                      </span>
                    </li>
                  );
                })}
              </ol>
              <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all"
                  style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
                />
              </div>
            </div>

            <Card className="mt-6 p-5 sm:p-6">
              {step === 0 ? (
                <div className="space-y-4">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                      Property details
                    </h2>
                    <p className="text-sm text-slate-500">
                      Tell us about the property you want to price.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field
                      label="Property name"
                      htmlFor="prop-name"
                      required
                      className="sm:col-span-2"
                    >
                      <Input
                        id="prop-name"
                        value={propertyForm.name}
                        onChange={(event) =>
                          setPropertyForm((current) => ({
                            ...current,
                            name: event.target.value,
                          }))
                        }
                        placeholder="e.g. Haveli Rang Homestay"
                      />
                    </Field>
                    <Field label="City" htmlFor="prop-city" required>
                      <Input
                        id="prop-city"
                        value={propertyForm.city}
                        onChange={(event) =>
                          setPropertyForm((current) => ({
                            ...current,
                            city: event.target.value,
                          }))
                        }
                      />
                    </Field>
                    <Field label="State" htmlFor="prop-state">
                      <Input
                        id="prop-state"
                        value={propertyForm.state}
                        onChange={(event) =>
                          setPropertyForm((current) => ({
                            ...current,
                            state: event.target.value,
                          }))
                        }
                      />
                    </Field>
                    <Field label="Star level" htmlFor="prop-star">
                      <Select
                        id="prop-star"
                        value={propertyForm.starLevel}
                        onChange={(event) =>
                          setPropertyForm((current) => ({
                            ...current,
                            starLevel: event.target.value,
                          }))
                        }
                      >
                        <option value="2">2-star</option>
                        <option value="3">3-star</option>
                        <option value="4">4-star</option>
                        <option value="5">5-star</option>
                      </Select>
                    </Field>
                    <Field
                      label="Address"
                      htmlFor="prop-address"
                      className="sm:col-span-2"
                    >
                      <Input
                        id="prop-address"
                        value={propertyForm.address}
                        onChange={(event) =>
                          setPropertyForm((current) => ({
                            ...current,
                            address: event.target.value,
                          }))
                        }
                      />
                    </Field>
                  </div>
                </div>
              ) : null}

              {step === 1 ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold text-slate-900">
                        Room types
                      </h2>
                      <p className="text-sm text-slate-500">
                        Add each room type and its base rate.
                      </p>
                    </div>
                    <Button variant="secondary" size="sm" onClick={addRoom}>
                      <Plus className="h-4 w-4" />
                      Add room type
                    </Button>
                  </div>
                  <div className="space-y-3">
                    {rooms.map((room, index) => (
                      <div
                        key={room.id}
                        className="rounded-xl border border-slate-200 p-3"
                      >
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-medium text-slate-500">
                            Room type {index + 1}
                          </p>
                          {rooms.length > 1 ? (
                            <button
                              type="button"
                              onClick={() => removeRoom(room.id)}
                              aria-label="Remove room type"
                              className="rounded-md p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          ) : null}
                        </div>
                        <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
                          <Field
                            label="Name"
                            htmlFor={`room-name-${room.id}`}
                            className="col-span-2 sm:col-span-1"
                          >
                            <Input
                              id={`room-name-${room.id}`}
                              value={room.name}
                              onChange={(event) =>
                                updateRoom(room.id, "name", event.target.value)
                              }
                              placeholder="Deluxe Room"
                            />
                          </Field>
                          <Field
                            label="Rooms"
                            htmlFor={`room-count-${room.id}`}
                          >
                            <Input
                              id={`room-count-${room.id}`}
                              type="number"
                              min={1}
                              value={room.rooms}
                              onChange={(event) =>
                                updateRoom(room.id, "rooms", event.target.value)
                              }
                            />
                          </Field>
                          <Field
                            label="Base rate (₹)"
                            htmlFor={`room-rate-${room.id}`}
                          >
                            <Input
                              id={`room-rate-${room.id}`}
                              type="number"
                              min={0}
                              step={50}
                              value={room.baseRate}
                              onChange={(event) =>
                                updateRoom(
                                  room.id,
                                  "baseRate",
                                  event.target.value,
                                )
                              }
                            />
                          </Field>
                          <Field
                            label="Max guests"
                            htmlFor={`room-guests-${room.id}`}
                          >
                            <Input
                              id={`room-guests-${room.id}`}
                              type="number"
                              min={1}
                              value={room.maxGuests}
                              onChange={(event) =>
                                updateRoom(
                                  room.id,
                                  "maxGuests",
                                  event.target.value,
                                )
                              }
                            />
                          </Field>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {step === 2 ? (
                <div className="space-y-4">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                      Floor and ceiling prices
                    </h2>
                    <p className="text-sm text-slate-500">
                      Dynaprix will never suggest a price outside these bounds.
                    </p>
                  </div>
                  <div className="space-y-3">
                    {rooms.map((room) => {
                      const bounds = floors[room.id] ?? {
                        floor: "",
                        ceiling: "",
                      };
                      return (
                        <div
                          key={room.id}
                          className="rounded-xl border border-slate-200 p-3"
                        >
                          <p className="text-sm font-medium text-slate-900">
                            {room.name || "Untitled room type"}
                          </p>
                          <div className="mt-2 grid grid-cols-2 gap-3">
                            <Field
                              label="Floor (₹)"
                              htmlFor={`floor-${room.id}`}
                            >
                              <Input
                                id={`floor-${room.id}`}
                                type="number"
                                min={0}
                                step={50}
                                value={bounds.floor}
                                onChange={(event) =>
                                  updateFloor(
                                    room.id,
                                    "floor",
                                    event.target.value,
                                  )
                                }
                              />
                            </Field>
                            <Field
                              label="Ceiling (₹)"
                              htmlFor={`ceiling-${room.id}`}
                            >
                              <Input
                                id={`ceiling-${room.id}`}
                                type="number"
                                min={0}
                                step={50}
                                value={bounds.ceiling}
                                onChange={(event) =>
                                  updateFloor(
                                    room.id,
                                    "ceiling",
                                    event.target.value,
                                  )
                                }
                              />
                            </Field>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {step === 3 ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold text-slate-900">
                        Upload booking history
                      </h2>
                      <p className="text-sm text-slate-500">
                        A CSV or Excel export from your booking channels.
                      </p>
                    </div>
                    <a
                      href="/booking-template.csv"
                      download
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 transition hover:text-indigo-700"
                    >
                      <Download className="h-4 w-4" />
                      Download template
                    </a>
                  </div>

                  <label
                    htmlFor="booking-file"
                    onDragOver={(event) => {
                      event.preventDefault();
                      setDragActive(true);
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={(event) => {
                      event.preventDefault();
                      setDragActive(false);
                      handleFile(event.dataTransfer.files?.[0]);
                    }}
                    className={cn(
                      "flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition",
                      dragActive
                        ? "border-indigo-400 bg-indigo-50"
                        : "border-slate-200 bg-slate-50/60 hover:border-indigo-300 hover:bg-indigo-50/40",
                    )}
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200">
                      {uploadedFile ? (
                        <FileSpreadsheet className="h-5 w-5" />
                      ) : (
                        <Upload className="h-5 w-5" />
                      )}
                    </span>
                    <p className="mt-3 text-sm font-medium text-slate-800">
                      {uploadedFile
                        ? uploadedFile
                        : "Drag & drop your file here"}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      CSV or Excel · up to 10 MB
                    </p>
                    <span className="mt-3 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm ring-1 ring-slate-200">
                      {uploadedFile ? "Choose another file" : "Browse files"}
                    </span>
                    <input
                      id="booking-file"
                      type="file"
                      accept=".csv,.xlsx,.xls"
                      className="sr-only"
                      onChange={(event) =>
                        handleFile(event.target.files?.[0])
                      }
                    />
                  </label>

                  {uploadedFile ? (
                    <div className="rounded-2xl border border-slate-200 p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="emerald">
                          <Check className="h-3 w-3" />
                          Validated
                        </Badge>
                        <span className="text-xs text-slate-500">
                          1,284 rows read · 1,251 imported · 21 fixed · 12
                          rejected
                        </span>
                      </div>
                      <div className="mt-3 overflow-x-auto">
                        <table className="w-full min-w-[420px] text-left text-sm">
                          <thead>
                            <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                              <th className="py-2 pr-3 font-semibold">Issue</th>
                              <th className="py-2 pr-3 text-right font-semibold">
                                Rows
                              </th>
                              <th className="py-2 text-right font-semibold">
                                Action
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {ISSUES.map((issue) => (
                              <tr
                                key={issue.issue}
                                className="border-b border-slate-50 last:border-0"
                              >
                                <td className="py-2 pr-3 text-slate-700">
                                  {issue.issue}
                                </td>
                                <td className="tnum py-2 pr-3 text-right text-slate-500">
                                  {issue.rows}
                                </td>
                                <td className="py-2 text-right">
                                  <Badge
                                    variant={
                                      issue.action === "Fixed"
                                        ? "emerald"
                                        : "rose"
                                    }
                                  >
                                    {issue.action}
                                  </Badge>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : null}

                  <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 px-3 py-2.5 text-xs text-slate-500">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <p>
                      We never store guest names, phones or ID documents.
                    </p>
                  </div>
                </div>
              ) : null}

              {step === 4 ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold text-slate-900">
                        Add competitors
                      </h2>
                      <p className="text-sm text-slate-500">
                        Add 3 to 5 nearby properties to compare against.
                      </p>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={addCompetitor}
                      disabled={competitors.length >= 5}
                    >
                      <Plus className="h-4 w-4" />
                      Add competitor
                    </Button>
                  </div>
                  <div className="space-y-3">
                    {competitors.map((competitor, index) => (
                      <div
                        key={competitor.id}
                        className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-[1fr_150px_auto] sm:items-end"
                      >
                        <Field
                          label={`Competitor ${index + 1}`}
                          htmlFor={`comp-name-${competitor.id}`}
                        >
                          <Input
                            id={`comp-name-${competitor.id}`}
                            value={competitor.name}
                            onChange={(event) =>
                              updateCompetitor(
                                competitor.id,
                                "name",
                                event.target.value,
                              )
                            }
                            placeholder="Property name"
                          />
                        </Field>
                        <Field
                          label="Star level"
                          htmlFor={`comp-star-${competitor.id}`}
                        >
                          <Select
                            id={`comp-star-${competitor.id}`}
                            value={competitor.stars}
                            onChange={(event) =>
                              updateCompetitor(
                                competitor.id,
                                "stars",
                                event.target.value,
                              )
                            }
                          >
                            <option value="3">3-star</option>
                            <option value="4">4-star</option>
                            <option value="5">5-star</option>
                          </Select>
                        </Field>
                        <button
                          type="button"
                          onClick={() => removeCompetitor(competitor.id)}
                          aria-label="Remove competitor"
                          className="mb-1 rounded-md p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                  {competitors.length < 3 ? (
                    <p className="text-xs font-medium text-amber-600">
                      Add at least 3 competitors to continue.
                    </p>
                  ) : null}
                </div>
              ) : null}
            </Card>

            <div className="mt-5 flex items-center justify-between">
              <Button
                variant="secondary"
                onClick={back}
                disabled={step === 0}
              >
                Back
              </Button>
              <span className="text-xs font-medium text-slate-400">
                Step {step + 1} of {STEPS.length}
              </span>
              {step < STEPS.length - 1 ? (
                <Button onClick={next} disabled={!canProceed}>
                  Next
                </Button>
              ) : (
                <Button onClick={() => setDone(true)} disabled={!canProceed}>
                  Finish setup
                </Button>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
