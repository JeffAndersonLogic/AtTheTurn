// AtTheTurn — Feature 4: Record Book. Extracted from AtTheTurn-App-v4.jsx.
// Record display adapted for the holders[] co-holder shape (RecordBook-Logic.md
// §3.3) in place of v4's mocked single-holder fields — same visual language.

import type { Award, ProgramRecord, SeasonSummary } from "../types/schema";
import { T, num, GRAIN } from "../lib/theme";
import { Btn, Card, Chip, Eyebrow, SectionLabel, h2 } from "./ui/primitives";
import { IconTrophy } from "./ui/icons";
import type { Role } from "./RoleTypes";

interface RecordBookViewProps {
  records: ProgramRecord[];
  awards: Award[];
  seasons: SeasonSummary[];
  onCloseSeason: () => void;
  seasonClosed: boolean;
  role: Role;
  blocking?: string[];
}

const formatHolders = (record: ProgramRecord): string =>
  record.holders.map((h) => `${h.playerName} · set ${h.seasonSet}`).join(",  ");

export function RecordBookView({ records, awards, seasons, onCloseSeason, seasonClosed, role, blocking = [] }: RecordBookViewProps) {
  const maxMatches = Math.max(...seasons.map((s) => s.wins + s.losses), 1);
  return (
    <div className="att-fade">
      <Eyebrow>Record Book</Eyebrow>
      <h2 style={h2}>Program history</h2>
      <div style={{ color: T.iron, fontSize: 13, marginTop: 3 }}>
        Auto-built from every match your program plays. Nothing extra to maintain.
      </div>

      <SectionLabel>Standing records</SectionLabel>
      <div style={{ display: "grid", gap: 9 }}>
        {records.map((r) => (
          <Card key={r.recordId} style={{
            display: "flex", alignItems: "center", gap: 15, padding: "13px 16px",
            backgroundImage: `${GRAIN}, linear-gradient(180deg, #26292B 0%, #1F2224 100%)`,
          }}>
            <div style={{ width: 56, textAlign: "center", flexShrink: 0 }}>
              <div style={{
                fontFamily: "Manrope", fontWeight: 800, fontSize: 27, letterSpacing: "-0.02em",
                color: T.goldBright, lineHeight: 1, ...num,
                textShadow: "0 1px 12px rgba(201,164,106,0.25)",
              }}>{r.value}</div>
              <div style={{ width: 22, height: 2, background: `linear-gradient(90deg, ${T.gold}, transparent)`, margin: "6px auto 0", borderRadius: 2 }} />
            </div>
            <div style={{ borderLeft: "1px solid rgba(255,253,247,0.07)", paddingLeft: 15 }}>
              <div style={{ fontWeight: 600, fontSize: 14, letterSpacing: "-0.01em" }}>{r.category}</div>
              <div style={{ color: T.iron, fontSize: 12, marginTop: 2, ...num }}>{formatHolders(r)}</div>
            </div>
          </Card>
        ))}
      </div>

      <SectionLabel>Season archive</SectionLabel>
      <div style={{ display: "grid", gap: 9 }}>
        {seasons.map((s) => {
          const total = s.wins + s.losses;
          const width = (total / maxMatches) * 100;
          return (
            <Card key={s.seasonYear} style={{
              padding: "13px 16px",
              backgroundImage: `${GRAIN}, linear-gradient(180deg, #26292B 0%, #1F2224 100%)`,
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 9 }}>
                <div>
                  <span style={{ fontFamily: "Manrope", fontWeight: 800, fontSize: 16, letterSpacing: "-0.01em", ...num }}>{s.seasonYear}</span>
                  {s.note && <span style={{ color: T.iron, fontSize: 12, marginLeft: 9 }}>{s.note}</span>}
                </div>
                <div style={{ fontFamily: "Manrope", fontWeight: 800, fontSize: 17, color: T.paper, ...num }}>
                  {s.wins}<span style={{ color: T.ironDeep, margin: "0 2px" }}>–</span>{s.losses}
                </div>
              </div>
              {/* proportional W/L bar — width encodes matches played, split encodes results */}
              <div style={{ width: `${width}%`, minWidth: 60, height: 7, borderRadius: 4, overflow: "hidden", display: "flex", boxShadow: "inset 0 1px 2px rgba(0,0,0,0.4)" }}>
                <div style={{ width: `${(s.wins / total) * 100}%`, background: `linear-gradient(90deg, ${T.gold}, ${T.goldBright})` }} />
                <div style={{ flex: 1, background: "rgba(192,91,77,0.45)" }} />
              </div>
            </Card>
          );
        })}
      </div>

      <SectionLabel>Awards</SectionLabel>
      <Card style={{ padding: "6px 16px", backgroundImage: `${GRAIN}, linear-gradient(180deg, #26292B 0%, #1F2224 100%)` }}>
        {awards.map((a, i) => (
          <div key={a.awardId} style={{
            display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13, padding: "11px 0",
            borderBottom: i < awards.length - 1 ? "1px solid rgba(255,253,247,0.05)" : "none",
          }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 9 }}>
              <span style={{ color: T.gold }}><IconTrophy size={15} /></span>
              <span style={{ fontWeight: 600 }}>{a.title}</span>
              <span style={{ color: T.ironDeep, fontSize: 12, ...num }}>{a.seasonYear}</span>
            </span>
            <span style={{ color: T.iron }}>{a.playerName}</span>
          </div>
        ))}
      </Card>

      {role === "coach" && <Card style={{
        marginTop: 18, border: "1px solid rgba(201,164,106,0.3)",
        background: "linear-gradient(180deg, rgba(201,164,106,0.06) 0%, rgba(38,41,43,0.9) 55%), linear-gradient(180deg, #26292B, #1F2224)",
      }}>
        <div style={{ fontWeight: 600, fontSize: 14.5, marginBottom: 5, letterSpacing: "-0.01em" }}>Close the 2027 season</div>
        <div style={{ color: T.iron, fontSize: 12.5, lineHeight: 1.55, marginBottom: 13 }}>
          Aggregates every completed match into a season summary, checks all rounds against standing records, and archives the roster snapshot. One tap, done.
        </div>
        {seasonClosed
          ? <Chip tone="done">2027 archived to Record Book</Chip>
          : <Btn primary onClick={onCloseSeason}>Close season &amp; archive</Btn>}

        {/* RecordBook-Logic.md §4.3 — blocking conditions surface here with a
            clear, specific message instead of silently producing a wrong W/L total. */}
        {blocking.length > 0 && (
          <div className="att-fade" style={{
            marginTop: 12, borderRadius: 10, padding: "10px 12px",
            background: "rgba(192,91,77,0.12)", border: "1px solid rgba(192,91,77,0.3)",
            color: "#EBA99E", fontSize: 12.5, lineHeight: 1.55,
          }}>
            <div style={{ fontWeight: 700, marginBottom: 4 }}>Can't close the season yet</div>
            {blocking.map((reason, i) => <div key={i}>{reason}</div>)}
          </div>
        )}
      </Card>}
    </div>
  );
}
