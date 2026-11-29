"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { DayStatus, RoomTypeId } from "@/lib/types";

export interface DayDecision {
  status: DayStatus;
  finalPrice?: number;
}

type DecisionMap = Record<string, DayDecision>;

export interface DecisionEntry extends DayDecision {
  roomTypeId: RoomTypeId;
  date: string;
}

interface CalendarStore {
  decisions: DecisionMap;
  setDecision: (roomTypeId: RoomTypeId, date: string, decision: DayDecision) => void;
  setDecisions: (entries: DecisionEntry[]) => void;
}

const CalendarContext = createContext<CalendarStore | null>(null);

export function decisionKey(roomTypeId: RoomTypeId, date: string): string {
  return `${roomTypeId}:${date}`;
}

export function CalendarProvider({ children }: { children: ReactNode }) {
  const [decisions, setDecisionsState] = useState<DecisionMap>({});

  const setDecision = useCallback(
    (roomTypeId: RoomTypeId, date: string, decision: DayDecision) => {
      setDecisionsState((current) => ({
        ...current,
        [decisionKey(roomTypeId, date)]: decision,
      }));
    },
    [],
  );

  const setDecisions = useCallback((entries: DecisionEntry[]) => {
    setDecisionsState((current) => {
      const next = { ...current };
      for (const entry of entries) {
        next[decisionKey(entry.roomTypeId, entry.date)] = {
          status: entry.status,
          finalPrice: entry.finalPrice,
        };
      }
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ decisions, setDecision, setDecisions }),
    [decisions, setDecision, setDecisions],
  );

  return (
    <CalendarContext.Provider value={value}>
      {children}
    </CalendarContext.Provider>
  );
}

export function useCalendarStore(): CalendarStore {
  const context = useContext(CalendarContext);
  if (!context) {
    throw new Error("useCalendarStore must be used within a CalendarProvider");
  }
  return context;
}
