import { useEffect, useRef, useState, useLayoutEffect } from "react";
import type { Match, Round } from "../types/schema";
import { subscribeToRounds, updateHoleScore } from "../services/rounds";
import type { Theme } from "../lib/theme";
import { T, num } from "../lib/theme";
import { PARS, roundTotals, toParLabel, cellColor } from "../lib/scoring";
import { Card, Chip, Eyebrow, HoleStrip, SkeletonMatchDay, EmptyFairway, h2 } from "./ui/primitives";
import { IconChevron, IconPin } from "./ui/Icons";

/* ============================================================
   FLIP — leaderboard rows glide to new positions on re-sort
   ============================================================ */
function useFlip() {
  const nodes = useRef(new Map<string, HTMLDivElement>());
  const prevTops = useRef(new Map<string, number>());
  useLayoutEffect(() => {
    const current = new Map<string, number>();
    nodes.current.forEach((node, key) => {
      if (node) current.set(key, node.getBoundingClientRect().top);
    });
    current.forEach((top, key) => {
      const old = prevTops.current.get(key);
      const node = nodes.current.get(key);
      if (old != null && node && Math.abs(old - top) > 1) {
        node.style.transition = "none";
        node.style.transform = `translateY(${old - top}px)`;
        requestAnimationFrame(() => {
          node.style.transition = "transform .5s cubic-bezier(.22,.8,.36,1)";
          node.style.transform = "";
        });
      }
    });
    prevTops.current = current;
  });
  return (key: string) => (el: HTMLDivElement | null) => {
    if (el) nodes.current.set(key, el);
    else nodes.current.delete(key);
  };
}

interface MatchDayViewProps {
  matches: Match[];
  theme: Theme;
  booting: boolean;
  role: "coach" | "parent";
  linkedPlayerIds: string[];
}

/* ============================================================
   FEATURE 2 — LIVE SCORING
   Ported from AtTheTurn-App-v4.jsx MatchDayView, wired to
   services/rounds.ts (subscribeToRounds mirrors a future onSnapshot
   listener; updateHoleScore mirrors a future updateDoc write).
   ============================================================ */
export default function MatchDayView({ matches, theme, booting, role, linkedPlayerIds }: MatchDayViewProps) {
  const live = matches.find((m) => m.status === "in_progress");
  const [rounds, setRounds] = useState<Round[]>([]);
  const [entryFor, setEntryFor] = useState<string | null>(null);
  const flipRef = useFlip();
  const canEdit = (r: Round) => role === "coach" || linkedPlayerIds.includes(r.playerId);

  useEffect(() => {
    if (!live) { setRounds([]); return; }
    return subscribeToRounds(live.matchId, setRounds);
  }, [live?.matchId]);

  if (booting) return <SkeletonMatchDay />;

  if (!live) return (
    <Card className="att-fade" style={{ textAlign: "center", padding: "40px 20px" }}>
      <EmptyFairway />
      <div style={{ color: T.paper, fontSize: 14.5, fontWeight: 600, marginTop: 14 }}>No match in progress</div>
      <div style={{ color: T.ironDeep, fontSize: 12.5, marginTop: 4 }}>Start one from the Schedule tab.</div>
    </Card>
  );

  const board = [...rounds]
    .map((r) => ({ ...r, ...roundTotals(r.holeScores) }))
    .sort((a, b) => (a.thru === 0 ? 1 : b.thru === 0 ? -1 : a.toPar - b.toPar));

  const teamToPar = board.slice(0, 4).reduce((s, r) => s + r.toPar, 0);

  const setStroke = (roundId: string, hole: number, delta: number) => {
    const r = rounds.find((x) => x.roundId === roundId);
    if (!r) return;
    const cur = r.holeScores[hole];
    const next = cur.strokes == null ? cur.par + delta : Math.max(1, cur.strokes + delta);
    updateHoleScore(live.matchId, roundId, hole, next);
  };

  const clearStroke = (roundId: string, hole: number) => {
    updateHoleScore(live.matchId, roundId, hole, null);
  };

  return (
    <div className="att-fade">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 6 }}>
        <div>
          <Eyebrow>Match Day</Eyebrow>
          <h2 style={h2}>vs {live.opponent.join(", ")}</h2>
          <div style={{ color: T.iron, fontSize: 13, marginTop: 3, display: "flex", alignItems: "center", gap: 5 }}>
            <IconPin size={13} style={{ display: "inline-block", color: T.ironDeep }} />
            {live.course.name} · {live.course.teeTime}
          </div>
        </div>
        <Chip tone="live">Live</Chip>
      </div>

      {/* Team score strip — broadcast graphic, the signature element */}
      <div style={{
        margin: "16px 0", borderRadius: 16, overflow: "hidden", position: "relative",
        background: `linear-gradient(135deg, #235240 0%, ${T.fairway} 55%, #142B21 100%)`,
        border: "1px solid rgba(255,253,247,0.1)",
        boxShadow: "0 2px 4px rgba(0,0,0,0.4), 0 10px 30px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,253,247,0.12)",
      }}>
        <div style={{
          position: "absolute", inset: 0, opacity: 0.5, pointerEvents: "none",
          background: "repeating-linear-gradient(115deg, rgba(255,253,247,0.03) 0 16px, transparent 16px 32px)",
        }} />
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${T.gold}, rgba(201,164,106,0.15))` }} />
        <div style={{ position: "relative", padding: "18px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 10.5, letterSpacing: "0.16em", color: "rgba(255,253,247,0.55)", textTransform: "uppercase", fontWeight: 700 }}>
              Team score · top 4 count
            </div>
            <div key={teamToPar} className="att-tick"
              style={{ fontFamily: "Manrope", fontWeight: 800, fontSize: 42, letterSpacing: "-0.03em", color: T.paper, lineHeight: 1.05, marginTop: 2, ...num }}>
              {toParLabel(teamToPar)}
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontFamily: "Manrope", fontWeight: 800, fontSize: 19, color: T.goldBright, ...num }}>
              {board.filter((r) => r.thru > 0).length}<span style={{ color: "rgba(255,253,247,0.35)", fontWeight: 700 }}> / {board.length}</span>
            </div>
            <div style={{ color: "rgba(255,253,247,0.5)", fontSize: 11, letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 600 }}>on course</div>
          </div>
        </div>
      </div>

      {/* Live leaderboard */}
      <div style={{ display: "grid", gap: 9 }}>
        {board.map((r, i) => {
          const leader = i === 0 && r.thru > 0;
          return (
            <div key={r.roundId} ref={flipRef(r.roundId)} style={{ willChange: "transform" }}>
              <Card className={canEdit(r) ? "att-hover" : undefined}
                onClick={() => canEdit(r) && setEntryFor(entryFor === r.roundId ? null : r.roundId)}
                style={{
                  display: "flex", alignItems: "center", gap: 13, cursor: canEdit(r) ? "pointer" : "default", padding: "12px 14px",
                  borderColor: leader ? "rgba(201,164,106,0.35)" : T.edge,
                  background: leader
                    ? "linear-gradient(180deg, rgba(201,164,106,0.09) 0%, rgba(38,41,43,0.9) 40%), linear-gradient(180deg, #26292B, #1F2224)"
                    : T.surface,
                }}>
                <div style={{
                  width: 26, height: 26, borderRadius: 7, flexShrink: 0,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontFamily: "Manrope", fontWeight: 800, fontSize: 13, ...num,
                  background: leader ? `linear-gradient(180deg, ${T.goldBright}, ${T.gold})` : "rgba(255,253,247,0.05)",
                  color: leader ? "#141210" : T.ironDeep,
                  boxShadow: leader ? "0 1px 3px rgba(0,0,0,0.4)" : "none",
                }}>
                  {i + 1}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 14.5, letterSpacing: "-0.01em", display: "flex", alignItems: "center", gap: 7 }}>
                    {r.playerName}
                    {role === "parent" && linkedPlayerIds.includes(r.playerId) && (
                      <span style={{
                        fontSize: 9, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase",
                        color: T.goldBright, background: "rgba(201,164,106,0.14)",
                        border: "1px solid rgba(201,164,106,0.35)", borderRadius: 99, padding: "2px 7px",
                      }}>Yours</span>
                    )}
                  </div>
                  <HoleStrip holeScores={r.holeScores} />
                </div>
                <div style={{ textAlign: "right", display: "flex", alignItems: "center", gap: 10 }}>
                  <div>
                    <div key={r.toPar} className="att-tick"
                      style={{
                        fontFamily: "Manrope", fontWeight: 800, fontSize: 21, letterSpacing: "-0.02em", ...num,
                        color: r.thru === 0 ? T.ironDeep : r.toPar < 0 ? T.goldBright : r.toPar > 0 ? "#EBA99E" : T.paper,
                      }}>
                      {r.thru > 0 ? toParLabel(r.toPar) : "—"}
                    </div>
                    <div style={{ color: T.ironDeep, fontSize: 10.5, ...num }}>
                      {r.thru > 0 ? `Thru ${r.thru}` : "Not started"}
                    </div>
                  </div>
                  {canEdit(r) && (
                    <span style={{
                      color: T.ironDeep, transition: "transform .2s ease",
                      transform: entryFor === r.roundId ? "rotate(90deg)" : "none",
                    }}>
                      <IconChevron size={15} />
                    </span>
                  )}
                </div>
              </Card>

              {/* Parent score entry — scorecard grid */}
              {entryFor === r.roundId && (
                <Card className="att-fade" style={{ marginTop: 7, border: `1px solid ${theme.base}66`, padding: 14 }}>
                  <div style={{ fontSize: 11.5, color: T.iron, marginBottom: 12, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <span style={{ fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase", fontSize: 10.5, color: T.ironDeep }}>{role === "coach" ? "Hole-by-hole entry · coach" : "Scoring your player"}</span>
                    <span style={{ color: T.ironDeep, fontSize: 10.5 }}>double-tap a score to clear</span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 9 }}>
                    {PARS.map((par, hi) => {
                      const hole = hi + 1;
                      const hs = r.holeScores[hole];
                      const c = cellColor(hs.strokes, par);
                      return (
                        <div key={hole} style={{
                          background: T.steelDeep, borderRadius: 11, padding: "9px 6px 10px", textAlign: "center",
                          border: "1px solid rgba(255,253,247,0.05)", boxShadow: "inset 0 1px 3px rgba(0,0,0,0.3)",
                        }}>
                          <div style={{ fontSize: 9.5, color: T.ironDeep, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", ...num }}>
                            H{hole} · Par {par}
                          </div>
                          <div onDoubleClick={() => clearStroke(r.roundId, hole)}
                            style={{
                              fontFamily: "Manrope", fontWeight: 800, fontSize: 21, margin: "7px auto", ...num,
                              background: c.bg, color: c.fg, borderRadius: 8, width: 40, height: 34,
                              border: `1px solid ${c.ring}`,
                              display: "flex", alignItems: "center", justifyContent: "center",
                              transition: "background .2s ease, color .2s ease",
                            }}>
                            {hs.strokes ?? "·"}
                          </div>
                          <div style={{ display: "flex", justifyContent: "center", gap: 7 }}>
                            {[-1, 1].map((d) => (
                              <button key={d} className="att-press"
                                onClick={(e) => { e.stopPropagation(); setStroke(r.roundId, hole, d); }}
                                style={{
                                  width: 27, height: 27, borderRadius: 99, cursor: "pointer",
                                  border: "1px solid rgba(255,253,247,0.14)",
                                  background: "rgba(255,253,247,0.04)", color: T.paper,
                                  fontSize: 15, fontWeight: 600, lineHeight: 1,
                                  display: "flex", alignItems: "center", justifyContent: "center",
                                  boxShadow: "inset 0 1px 0 rgba(255,253,247,0.06)",
                                }}>
                                {d < 0 ? "−" : "+"}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </Card>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
