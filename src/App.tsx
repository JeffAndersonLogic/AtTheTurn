import { useEffect, useState } from "react";
import type { Match, Team } from "./types/schema";
import { getMatches } from "./services/matches";
import { DEMO_PARENT_ID, getParents } from "./services/parents";
import { getTeam, updateTeam } from "./services/teams";
import { deriveTheme, T } from "./lib/theme";
import { IconBook, IconCalendar, IconFlag, IconPalette, IconTurn, IconUsers } from "./components/ui/Icons";
import RosterView from "./components/RosterView";
import MatchDayView from "./components/MatchDayView";
import ScheduleView from "./components/ScheduleView";
import RecordBookView from "./components/RecordBookView";
import BrandingView from "./components/BrandingView";

/* Single-team pilot for now — becomes the signed-in coach/parent's team once Auth is wired. */
const TEAM_ID = "t1";

type Role = "coach" | "parent";
type TabId = "match" | "roster" | "schedule" | "records" | "branding";

const TABS: Array<{ id: TabId; label: string; Ico: typeof IconFlag }> = [
  { id: "match", label: "Match Day", Ico: IconFlag },
  { id: "roster", label: "Roster", Ico: IconUsers },
  { id: "schedule", label: "Schedule", Ico: IconCalendar },
  { id: "records", label: "Records", Ico: IconBook },
  { id: "branding", label: "Branding", Ico: IconPalette },
];

export default function App() {
  const [tab, setTab] = useState<TabId>("match");
  const [team, setTeam] = useState<Team | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [booting, setBooting] = useState(true);
  const [role, setRole] = useState<Role>("coach");
  const [linkedPlayerIds, setLinkedPlayerIds] = useState<string[]>([]);
  const [currentParentName, setCurrentParentName] = useState("");

  useEffect(() => {
    getTeam(TEAM_ID).then(setTeam);
    getMatches(TEAM_ID).then(setMatches);
    getParents(TEAM_ID).then((parents) => {
      const currentParent = parents.find((pa) => pa.parentId === DEMO_PARENT_ID);
      if (currentParent) {
        setLinkedPlayerIds(currentParent.linkedPlayerIds);
        setCurrentParentName(currentParent.name);
      }
    });
  }, []);

  /* Parents never land on coach-only tabs */
  useEffect(() => {
    if (role === "parent" && (tab === "roster" || tab === "branding")) setTab("match");
  }, [role, tab]);

  /* Simulated first-boot fetch — demonstrates skeleton states.
     When Firestore is wired, this becomes the real loading state. */
  useEffect(() => {
    const t = setTimeout(() => setBooting(false), 750);
    return () => clearTimeout(t);
  }, []);

  const handleUpdateTeam = async (patch: Partial<Team>) => {
    const next = await updateTeam(TEAM_ID, patch);
    setTeam(next);
  };

  if (!team) return null;

  const theme = deriveTheme(team.branding.primaryColor);
  const activeLinkedPlayerIds = role === "parent" ? linkedPlayerIds : [];

  return (
    <div style={{
      minHeight: "100vh", color: T.paper, fontFamily: "Inter, system-ui, sans-serif",
      background: `radial-gradient(1200px 500px at 50% -10%, rgba(201,164,106,0.05), transparent 60%), ${T.steel}`,
      WebkitFontSmoothing: "antialiased",
    } as React.CSSProperties}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@600;700;800&family=Inter:wght@400;500;600&display=swap');
        * { -webkit-tap-highlight-color: transparent; box-sizing: border-box; }
        button { font-family: Inter, system-ui, sans-serif; }
        button:focus-visible, input:focus-visible, select:focus-visible { outline: 2px solid ${T.blue}; outline-offset: 2px; }
        input::placeholder { color: ${T.ironDeep}; }
        .att-press { transition: transform .1s ease, filter .15s ease; }
        .att-press:active { transform: scale(0.96); }
        .att-press:hover { filter: brightness(1.08); }
        .att-hover { transition: border-color .18s ease, transform .18s ease; }
        .att-hover:hover { border-color: rgba(255,253,247,0.16); }
        .att-fade { animation: attFade .32s cubic-bezier(.22,.8,.36,1); }
        @keyframes attFade { from { opacity: 0; transform: translateY(7px); } to { opacity: 1; transform: none; } }
        .att-pulse { animation: attPulse 1.6s ease-in-out infinite; }
        @keyframes attPulse { 0%,100% { box-shadow: 0 0 0 0 rgba(201,164,106,0.45); } 55% { box-shadow: 0 0 0 5px rgba(201,164,106,0); } }
        .att-tick { animation: attTick .35s cubic-bezier(.22,.8,.36,1); }
        @keyframes attTick { 0% { opacity: 0; transform: translateY(-6px) scale(1.06); } 100% { opacity: 1; transform: none; } }
        .att-shimmer {
          background: linear-gradient(90deg, rgba(255,253,247,0.04) 25%, rgba(255,253,247,0.09) 50%, rgba(255,253,247,0.04) 75%);
          background-size: 400% 100%;
          animation: attShimmer 1.4s ease infinite;
        }
        @keyframes attShimmer { 0% { background-position: 100% 0; } 100% { background-position: -100% 0; } }
        @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; } }
      `}</style>

      {/* Team header */}
      <div style={{
        background: `linear-gradient(160deg, ${theme.tint} -40%, ${theme.base} 40%, ${theme.shade} 110%)`,
        padding: "15px 18px 13px", position: "sticky", top: 0, zIndex: 10,
        boxShadow: "0 2px 14px rgba(0,0,0,0.45)", transition: "background .25s ease",
      }}>
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${T.gold}, rgba(201,164,106,0.05) 75%)` }} />
        <div style={{ maxWidth: 560, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontFamily: "Manrope", fontWeight: 800, fontSize: 16.5, letterSpacing: "-0.02em", color: theme.onColor }}>{team.teamName}</div>
            <div style={{ fontSize: 11, color: theme.onColor, opacity: 0.68, marginTop: 1 }}>{team.schoolName}</div>
          </div>
          {/* Brand lockup */}
          <div style={{
            display: "flex", alignItems: "center", gap: 7,
            background: "rgba(18,20,21,0.85)", backdropFilter: "blur(6px)",
            padding: "6px 11px", borderRadius: 8,
            border: "1px solid rgba(255,253,247,0.1)",
            boxShadow: "inset 0 1px 0 rgba(255,253,247,0.07), 0 1px 3px rgba(0,0,0,0.35)",
          }}>
            <span style={{ color: T.gold }}><IconTurn size={14} /></span>
            <span style={{ fontFamily: "Manrope", fontWeight: 800, fontSize: 10.5, letterSpacing: "0.1em", color: T.gold }}>
              AT THE TURN
            </span>
          </div>
        </div>
      </div>

      {/* Role switcher — demo stand-in for Firebase Auth. Kept behind this
          switcher (not deleted) per handoff brief §4b: useful for demos
          and testing until Auth derives role from the signed-in uid. */}
      <div style={{ maxWidth: 560, margin: "0 auto", padding: "12px 18px 0" }}>
        <div style={{
          display: "flex", gap: 3, padding: 3, borderRadius: 10,
          background: "rgba(255,253,247,0.04)", border: "1px solid rgba(255,253,247,0.08)",
        }}>
          {(["coach", "parent"] as const).map((id) => {
            const active = role === id;
            return (
              <button key={id} onClick={() => setRole(id)} className="att-press"
                style={{
                  flex: 1, padding: "8px 0", borderRadius: 8, cursor: "pointer",
                  border: "none", fontSize: 12, fontWeight: 700, letterSpacing: "0.03em",
                  background: active ? `linear-gradient(180deg, ${T.goldBright}, ${T.gold})` : "transparent",
                  color: active ? "#141210" : T.ironDeep,
                  transition: "background .18s ease, color .18s ease",
                }}>
                {id === "coach" ? "Coach" : "Parent"}
              </button>
            );
          })}
        </div>
        {role === "parent" && (
          <div className="att-fade" style={{ fontSize: 11, color: T.ironDeep, marginTop: 7, textAlign: "center" }}>
            Signed in as {currentParentName} · parent of {linkedPlayerIds.length} players
          </div>
        )}
      </div>

      {/* Content */}
      <div style={{ maxWidth: 560, margin: "0 auto", padding: "22px 18px 96px" }}>
        {tab === "roster" && <RosterView teamId={TEAM_ID} theme={theme} />}
        {tab === "match" && <MatchDayView matches={matches} theme={theme} booting={booting} role={role} linkedPlayerIds={activeLinkedPlayerIds} />}
        {tab === "schedule" && <ScheduleView matches={matches} />}
        {tab === "records" && <RecordBookView teamId={TEAM_ID} role={role} />}
        {tab === "branding" && <BrandingView team={team} theme={theme} onUpdateTeam={handleUpdateTeam} />}
      </div>

      {/* Bottom tab bar */}
      <div style={{
        position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 10,
        background: "rgba(24,26,27,0.92)", backdropFilter: "blur(14px)",
        borderTop: "1px solid rgba(255,253,247,0.08)",
        boxShadow: "0 -4px 20px rgba(0,0,0,0.35)",
      }}>
        <div style={{ maxWidth: 560, margin: "0 auto", display: "flex", paddingBottom: "env(safe-area-inset-bottom)" }}>
          {TABS.filter(({ id }) => role === "coach" || (id !== "roster" && id !== "branding")).map(({ id, label: lbl, Ico }) => {
            const active = tab === id;
            return (
              <button key={id} onClick={() => setTab(id)} className="att-press"
                style={{
                  flex: 1, background: "none", border: "none", cursor: "pointer", position: "relative",
                  padding: "11px 0 12px", color: active ? T.goldBright : T.ironDeep,
                  fontSize: 9.5, fontWeight: 600, letterSpacing: "0.04em",
                  transition: "color .18s ease",
                }}>
                {active && (
                  <span style={{
                    position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)",
                    width: 26, height: 2, borderRadius: 2,
                    background: `linear-gradient(90deg, transparent, ${T.gold}, transparent)`,
                  }} />
                )}
                <span style={{ display: "flex", justifyContent: "center", marginBottom: 4 }}>
                  <Ico size={19} />
                </span>
                {lbl}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
