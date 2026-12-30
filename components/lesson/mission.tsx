"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { Baku } from "@/components/map/baku";
import { Icon } from "@/components/ui/icons";
import type { Goal, Simple } from "@/content/simple/types";
import { text, type Lang } from "@/lib/i18n";
import { Rich } from "./rich";

type Mission = Simple["mission"];
const Current = createContext<Mission | null>(null);
export const WithMission = ({ mission, children }: { mission: Mission; children: ReactNode }) => <Current value={mission}>{children}</Current>;

/** What the simulator shows right now. Leave the scores out while they are being worked out. */
export type Now = { best?: boolean; shape?: string; cv?: number; train?: number; /** Anything else a goal may ask for, by name. */ facts?: Record<string, string | number | boolean> };
const reached = (goal: Goal, now: Now) =>
  (!goal.best || now.best === true) &&
  (!goal.shape || now.shape === goal.shape) &&
  (goal.cv === undefined || (now.cv ?? -1) >= goal.cv) &&
  (goal.cvBelow === undefined || (now.cv ?? 2) < goal.cvBelow) &&
  (goal.train === undefined || (now.train ?? -1) >= goal.train) &&
  Object.entries(goal.is ?? {}).every(([k, v]) => now.facts?.[k] === v) &&
  Object.entries(goal.min ?? {}).every(([k, v]) => Number(now.facts?.[k] ?? -Infinity) >= v) &&
  Object.entries(goal.max ?? {}).every(([k, v]) => Number(now.facts?.[k] ?? Infinity) <= v);

/** Sits beside the controls of a simulator, and notices when the goal is reached. Shows nothing in lessons without a mission. */
export function MissionCard({ now, lang }: { now: Now; lang: Lang }) {
  const mission = useContext(Current);
  const [won, setWon] = useState(false);
  if (!mission) return null;
  if (!won && reached(mission.goal, now)) setWon(true);
  const t = text[lang].simple;
  return (
    <div className={`mb-6 gap-4 rounded-2xl p-4 sm:flex sm:items-start ${won ? "bg-done-tint" : "bg-tint"}`}>
      <Baku pose={won ? "happy" : "point"} className="float-left mb-1 mr-3 w-16 sm:float-none sm:m-0 sm:w-20" />
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold">{t.mission}</h3>
        <p className="mt-1 leading-7"><Rich lang={lang}>{mission.text}</Rich></p>
        <div aria-live="polite">
          {won && (
            <p className="mt-2 leading-7">
              <span className="flex items-center gap-2 font-semibold text-done"><Icon name="check" />{t.missionDone}</span>
              <Rich lang={lang}>{mission.found}</Rich>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
/** How to read the two lines of the score chart. */
export function ChartHelp({ lang }: { lang: Lang }) {
  return useContext(Current) && <p className="mb-2 text-sm leading-6 text-soft"><Rich lang={lang}>{{ en: text.en.simple.reading, id: text.id.simple.reading }}</Rich></p>;
}
