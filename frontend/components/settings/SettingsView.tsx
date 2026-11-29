"use client";

import { useState } from "react";
import {
  Bell,
  Check,
  CreditCard,
  MessageCircle,
  SlidersHorizontal,
  Sparkles,
  Zap,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Tabs } from "@/components/ui/Tabs";
import { Toggle } from "@/components/ui/Toggle";
import { Field, Input, Select } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { property } from "@/lib/mock/property";
import type { RoomTypeId } from "@/lib/types";
import { cn } from "@/lib/cn";

type SettingsTab = "pricing" | "notifications" | "billing";
type Rules = Record<RoomTypeId, { floor: string; ceiling: string }>;

const tabs = [
  { id: "pricing" as const, label: "Pricing rules", icon: SlidersHorizontal },
  { id: "notifications" as const, label: "Notifications", icon: Bell },
  { id: "billing" as const, label: "Billing", icon: CreditCard },
];

const proFeatures = [
  "Unlimited room types",
  "Daily price recommendations",
  "Competitor tracking",
  "Priority support",
];

export function SettingsView() {
  const [tab, setTab] = useState<SettingsTab>("pricing");
  const { toast } = useToast();

  const [rules, setRules] = useState<Rules>(() =>
    Object.fromEntries(
      property.roomTypes.map((room) => [
        room.id,
        { floor: String(room.floor), ceiling: String(room.ceiling) },
      ]),
    ) as Rules,
  );
  const [maxChange, setMaxChange] = useState(15);
  const [rounding, setRounding] = useState("50");
  const [alwaysShowReasons, setAlwaysShowReasons] = useState(true);

  const [digestEnabled, setDigestEnabled] = useState(true);
  const [digestTime, setDigestTime] = useState("08:00");
  const [email, setEmail] = useState("ananya@havelirang.in");
  const [whatsapp, setWhatsapp] = useState(false);

  const save = () => toast("Changes saved");

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-[28px]">
            Settings
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Configure pricing guardrails, notifications and billing.
          </p>
        </div>
        <Button onClick={save}>
          <Check className="h-4 w-4" />
          Save changes
        </Button>
      </div>

      <div className="mt-6">
        <Tabs
          tabs={tabs}
          value={tab}
          onChange={setTab}
          ariaLabel="Settings sections"
        />
      </div>

      <div className="mt-4 max-w-4xl space-y-4">
        {tab === "pricing" ? (
          <>
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Pricing guardrails</CardTitle>
                  <CardDescription>
                    Dynaprix never suggests a price outside these limits.
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {property.roomTypes.map((room) => (
                  <div
                    key={room.id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-900">
                        {room.name}
                      </p>
                      <span className="text-xs text-slate-500">
                        {room.rooms} rooms
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <Field label="Floor (₹)" htmlFor={`floor-${room.id}`}>
                        <Input
                          id={`floor-${room.id}`}
                          type="number"
                          inputMode="numeric"
                          min={0}
                          step={50}
                          value={rules[room.id].floor}
                          onChange={(event) =>
                            setRules((current) => ({
                              ...current,
                              [room.id]: {
                                ...current[room.id],
                                floor: event.target.value,
                              },
                            }))
                          }
                        />
                      </Field>
                      <Field label="Ceiling (₹)" htmlFor={`ceiling-${room.id}`}>
                        <Input
                          id={`ceiling-${room.id}`}
                          type="number"
                          inputMode="numeric"
                          min={0}
                          step={50}
                          value={rules[room.id].ceiling}
                          onChange={(event) =>
                            setRules((current) => ({
                              ...current,
                              [room.id]: {
                                ...current[room.id],
                                ceiling: event.target.value,
                              },
                            }))
                          }
                        />
                      </Field>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Change limits & display</CardTitle>
                  <CardDescription>
                    Keep recommendations predictable and easy to explain.
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="max-change"
                      className="text-sm font-medium text-slate-700"
                    >
                      Maximum price change per day
                    </label>
                    <span className="tnum rounded-lg bg-indigo-50 px-2 py-0.5 text-sm font-semibold text-indigo-700">
                      {maxChange}%
                    </span>
                  </div>
                  <input
                    id="max-change"
                    type="range"
                    min={5}
                    max={30}
                    step={1}
                    value={maxChange}
                    onChange={(event) => setMaxChange(Number(event.target.value))}
                    className="mt-2 w-full accent-indigo-600"
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    Suggested prices will never move more than {maxChange}% from
                    the previous night.
                  </p>
                </div>

                <Field
                  label="Rounding"
                  htmlFor="rounding"
                  hint="Suggested prices are rounded to the nearest step."
                >
                  <Select
                    id="rounding"
                    value={rounding}
                    onChange={(event) => setRounding(event.target.value)}
                  >
                    <option value="50">Nearest ₹50</option>
                    <option value="100">Nearest ₹100</option>
                  </Select>
                </Field>

                <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                  <Toggle
                    checked={alwaysShowReasons}
                    onChange={setAlwaysShowReasons}
                    label="Always show reason codes"
                    description="Every suggestion explains why the price changed."
                  />
                </div>
              </CardContent>
            </Card>
          </>
        ) : null}

        {tab === "notifications" ? (
          <>
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Daily digest</CardTitle>
                  <CardDescription>
                    A short summary of new suggestions every morning.
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                  <Toggle
                    checked={digestEnabled}
                    onChange={setDigestEnabled}
                    label="Email me the daily digest"
                    description="Includes pending suggestions and demand peaks."
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Digest time" htmlFor="digest-time">
                    <Select
                      id="digest-time"
                      value={digestTime}
                      onChange={(event) => setDigestTime(event.target.value)}
                      disabled={!digestEnabled}
                    >
                      <option value="07:00">07:00</option>
                      <option value="08:00">08:00</option>
                      <option value="09:00">09:00</option>
                      <option value="18:00">18:00</option>
                    </Select>
                  </Field>
                  <Field label="Email address" htmlFor="email">
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      disabled={!digestEnabled}
                    />
                  </Field>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Other channels</CardTitle>
                  <CardDescription>
                    More ways to reach you, as they become available.
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-emerald-600 shadow-sm ring-1 ring-slate-200">
                      <MessageCircle className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-medium text-slate-800">
                        WhatsApp digest
                      </p>
                      <p className="text-xs text-slate-500">
                        Get suggestions where you already chat.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="amber">Coming soon</Badge>
                    <Toggle
                      checked={whatsapp}
                      onChange={setWhatsapp}
                      disabled
                      ariaLabel="WhatsApp digest (coming soon)"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        ) : null}

        {tab === "billing" ? (
          <>
            <Card className="overflow-hidden border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-violet-50">
              <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm ring-1 ring-indigo-100">
                    <Sparkles className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Free pilot · {property.plan.trialDaysLeft} days left
                    </p>
                    <p className="mt-0.5 text-sm text-slate-600">
                      You&apos;re on the Pilot plan. No card required.
                    </p>
                  </div>
                </div>
                <Badge variant="emerald">Active</Badge>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Pro plan preview</CardTitle>
                  <CardDescription>
                    What comes after the pilot, once we agree on pricing.
                  </CardDescription>
                </div>
                <Badge variant="indigo">
                  <Zap className="h-3 w-3" />
                  Pro
                </Badge>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-semibold text-slate-900">
                  ₹ — per property / month
                </p>
                <p className="text-sm text-slate-500">
                  (to be decided after pilot)
                </p>
                <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {proFeatures.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-center gap-2 text-sm text-slate-600"
                    >
                      <Check className="h-4 w-4 text-emerald-600" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <div className="mt-5 flex flex-col gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-slate-500">
                    Payments are handled manually during the MVP.
                  </p>
                  <Button
                    variant="secondary"
                    onClick={() =>
                      toast("Payment link requested — we'll email you.", "info")
                    }
                  >
                    <CreditCard className="h-4 w-4" />
                    Request payment link
                  </Button>
                </div>
              </CardContent>
            </Card>
          </>
        ) : null}
      </div>

      <div className={cn("mt-6 flex max-w-4xl justify-end")}>
        <Button onClick={save}>
          <Check className="h-4 w-4" />
          Save changes
        </Button>
      </div>
    </div>
  );
}
