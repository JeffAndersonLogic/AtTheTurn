import type { Team } from "../types/schema";
import type { Theme } from "../lib/theme";
import { T } from "../lib/theme";
import { Btn, Card, Eyebrow, Input, SectionLabel, h2, label } from "./ui/primitives";
import { IconShield } from "./ui/Icons";

const SCHOOL_COLORS = ["#7A1F2B", "#14367B", "#1B5E20", "#4A148C", "#B23A00", "#0E5A5A", "#1A1C1D"];

interface BrandingViewProps {
  team: Team;
  theme: Theme;
  onUpdateTeam: (patch: Partial<Team>) => void;
}

/* ============================================================
   FEATURE 5 — BRANDING
   Ported from AtTheTurn-App-v4.jsx BrandingView, wired to services/teams.ts
   via the onUpdateTeam callback (App.tsx owns the Team doc + derived theme).
   ============================================================ */
export default function BrandingView({ team, theme, onUpdateTeam }: BrandingViewProps) {
  return (
    <div className="att-fade">
      <Eyebrow>Your Branding</Eyebrow>
      <h2 style={h2}>Make it yours</h2>
      <div style={{ color: T.iron, fontSize: 13, marginTop: 3, marginBottom: 18 }}>
        Pick one color. AtTheTurn builds your whole theme from it — and checks it stays readable.
      </div>

      <Card style={{ display: "grid", gap: 14 }}>
        <div>
          <label style={label}>School name</label>
          <Input value={team.schoolName} onChange={(e) => onUpdateTeam({ schoolName: e.target.value })} />
        </div>
        <div>
          <label style={label}>Team name</label>
          <Input value={team.teamName} onChange={(e) => onUpdateTeam({ teamName: e.target.value })} />
        </div>
        <div>
          <label style={label}>School color</label>
          <div style={{ display: "flex", gap: 11, flexWrap: "wrap", marginTop: 7 }}>
            {SCHOOL_COLORS.map((c) => {
              const active = team.branding.primaryColor === c;
              return (
                <button key={c} className="att-press"
                  onClick={() => onUpdateTeam({ branding: { ...team.branding, primaryColor: c } })}
                  aria-label={`School color ${c}`}
                  style={{
                    width: 38, height: 38, borderRadius: 99, cursor: "pointer", padding: 0,
                    background: `linear-gradient(145deg, ${c}, rgba(0,0,0,0.35)), ${c}`,
                    border: active ? `2px solid ${T.goldBright}` : "1px solid rgba(255,253,247,0.16)",
                    boxShadow: active
                      ? `0 0 0 3px rgba(201,164,106,0.2), inset 0 1px 0 rgba(255,253,247,0.25)`
                      : "inset 0 1px 0 rgba(255,253,247,0.2), 0 1px 3px rgba(0,0,0,0.4)",
                    transition: "border .15s ease, box-shadow .15s ease",
                  }} />
              );
            })}
          </div>
        </div>
      </Card>

      <SectionLabel>Your generated theme</SectionLabel>
      <Card>
        <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          {([["Base", theme.base], ["Tint", theme.tint], ["Shade", theme.shade], ["Deep", theme.deep]] as const).map(([name, c]) => (
            <div key={name} style={{ flex: 1, textAlign: "center" }}>
              <div style={{
                height: 34, borderRadius: 8, background: c,
                border: "1px solid rgba(255,253,247,0.12)",
                boxShadow: "inset 0 1px 0 rgba(255,253,247,0.15)",
                transition: "background .25s ease",
              }} />
              <div style={{ fontSize: 9.5, color: T.ironDeep, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", marginTop: 5 }}>{name}</div>
            </div>
          ))}
        </div>
        <div style={{
          display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: theme.passesAA ? "#A3CBB6" : "#EBA99E",
          background: theme.passesAA ? "rgba(27,58,45,0.4)" : "rgba(192,91,77,0.15)",
          border: `1px solid ${theme.passesAA ? "rgba(127,180,150,0.25)" : "rgba(192,91,77,0.3)"}`,
          borderRadius: 9, padding: "8px 12px",
        }}>
          <IconShield size={14} />
          <span>
            Text contrast {theme.ratio.toFixed(1)}:1 — {theme.passesAA ? "passes WCAG AA. Readable for every parent and player." : "below WCAG AA. Try a darker shade."}
          </span>
        </div>
      </Card>

      <SectionLabel>Live preview — team header</SectionLabel>
      <Card style={{ padding: 0, overflow: "hidden" }}>
        <div style={{
          background: `linear-gradient(160deg, ${theme.tint} -30%, ${theme.base} 45%, ${theme.shade} 100%)`,
          padding: "20px 18px", position: "relative", transition: "background .25s ease",
        }}>
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${T.gold}, transparent 70%)` }} />
          <div style={{ fontFamily: "Manrope", fontWeight: 800, fontSize: 20, letterSpacing: "-0.02em", color: theme.onColor }}>{team.teamName}</div>
          <div style={{ color: theme.onColor, opacity: 0.72, fontSize: 12, marginTop: 2 }}>{team.schoolName} · {team.currentSeason} season</div>
        </div>
        <div style={{ padding: "12px 18px", fontSize: 12, color: T.iron }}>
          This header is what parents see when they open your team link.
        </div>
      </Card>
    </div>
  );
}
