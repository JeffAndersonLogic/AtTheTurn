// AtTheTurn — Feature 3: Schedule + Snack Signup. Extracted from AtTheTurn-App-v4.jsx.

import type { Dispatch, SetStateAction } from "react";
import type { Match, SnackSlot } from "../types/schema";
import { T } from "../lib/theme";
import { Btn, Card, Eyebrow, h2 } from "./ui/primitives";
import { IconCheck, IconPin } from "./ui/icons";
import type { ChipTone } from "./ui/primitives";
import { Chip } from "./ui/primitives";

interface ScheduleViewProps {
  matches: Match[];
  snacks: Record<string, SnackSlot[]>;
  setSnacks: Dispatch<SetStateAction<Record<string, SnackSlot[]>>>;
}

export function ScheduleView({ matches, snacks, setSnacks }: ScheduleViewProps) {
  const claim = (matchId: string, slotId: string) => {
    setSnacks({
      ...snacks,
      [matchId]: snacks[matchId].map((s) =>
        s.slotId === slotId ? { ...s, claimedByName: s.claimedByName ? undefined : "You (Elena Torres)" } : s
      ),
    });
  };

  const statusChip: Record<Match["status"], { tone: ChipTone; label: string } | null> = {
    in_progress: { tone: "live", label: "Live" },
    completed: { tone: "done", label: "Final" },
    scheduled: { tone: "next", label: "Upcoming" },
    cancelled: null,
  };

  return (
    <div className="att-fade">
      <Eyebrow>Schedule</Eyebrow>
      <h2 style={h2}>2027 season</h2>
      <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
        {matches.map((m) => {
          const date = m.date.toDate();
          const chip = statusChip[m.status];
          return (
            <Card key={m.matchId} style={{ padding: 0, overflow: "hidden" }}>
              <div style={{ padding: "15px 16px", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                <div style={{ display: "flex", gap: 13, alignItems: "flex-start" }}>
                  {/* Date block — scorecard style */}
                  <div style={{
                    width: 46, borderRadius: 10, overflow: "hidden", flexShrink: 0, textAlign: "center",
                    border: "1px solid rgba(255,253,247,0.09)", boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
                  }}>
                    <div style={{ background: T.fairway, fontSize: 9, fontWeight: 800, letterSpacing: "0.12em", color: "rgba(255,253,247,0.8)", padding: "3px 0", textTransform: "uppercase" }}>
                      {date.toLocaleDateString("en-US", { month: "short" })}
                    </div>
                    <div style={{ background: T.steelDeep, fontFamily: "Manrope", fontWeight: 800, fontSize: 18, padding: "4px 0 5px", fontVariantNumeric: "tabular-nums" }}>
                      {date.getDate()}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 15, letterSpacing: "-0.01em" }}>
                      {m.type === "invitational" ? `${m.course.name} Invitational` : `vs ${m.opponent[0]}`}
                    </div>
                    <div style={{ color: T.iron, fontSize: 12, marginTop: 3, display: "flex", alignItems: "center", gap: 5 }}>
                      <IconPin size={12} style={{ display: "inline-block", color: T.ironDeep }} />
                      {m.course.teeTime} · {m.course.name}
                    </div>
                  </div>
                </div>
                {chip && <Chip tone={chip.tone}>{chip.label}</Chip>}
              </div>

              {snacks[m.matchId] && (
                <div style={{ padding: "12px 16px 14px", borderTop: "1px solid rgba(255,253,247,0.06)", background: "rgba(0,0,0,0.14)" }}>
                  <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.14em", color: T.ironDeep, textTransform: "uppercase", marginBottom: 9 }}>
                    Snack signup
                  </div>
                  <div style={{ display: "grid", gap: 7 }}>
                    {snacks[m.matchId].map((s) => (
                      <div key={s.slotId} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13 }}>
                        <span style={{ color: s.claimedByName ? T.iron : T.paper }}>{s.label}</span>
                        {s.claimedByName ? (
                          <span onClick={() => s.claimedByName?.startsWith("You") && claim(m.matchId, s.slotId)}
                            style={{
                              color: T.goldBright, fontSize: 12, display: "inline-flex", alignItems: "center", gap: 5,
                              cursor: s.claimedByName.startsWith("You") ? "pointer" : "default",
                            }}>
                            <IconCheck size={12} style={{ display: "inline-block" }} /> {s.claimedByName}
                          </span>
                        ) : (
                          <Btn small onClick={() => claim(m.matchId, s.slotId)}>Claim</Btn>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
