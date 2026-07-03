// AtTheTurn — app shell: tab navigation + team header + role switcher.
// Extracted from the bottom of AtTheTurn-App-v4.jsx.

import { useEffect, useState } from "react";
import { Timestamp } from "firebase/firestore";
import type { Award, Match, Parent, Player, ProgramRecord, Round, SeasonSummary, SnackSlot, Team } from "./types/schema";
import type { Role } from "./components/RoleTypes";
import { T, deriveTheme } from "./lib/theme";
import { closeSeason as closeSeasonPure } from "./lib/recordBook";
import { getTeam } from "./services/teams";
import { getPlayers } from "./services/players";
import { getParents } from "./services/parents";
import { getMatches } from "./services/matches";
import { getRoundsForMatch } from "./services/rounds";
import { getSnackSlotsForMatch } from "./services/snacks";
import { getRecords } from "./services/records";
import { getAwards } from "./services/awards";
import { getSeasons } from "./services/seasons";
import { TEAM_ID, DEMO_PARENT_ID } from "./services/mockData";
import { RosterView } from "./components/RosterView";
import { MatchDayView } from "./components/MatchDayView";
import { ScheduleView } from "./components/ScheduleView";
import { RecordBookView } from "./components/RecordBookView";
import { BrandingView } from "./components/BrandingView";
import { IconBook, IconCalendar, IconFlag, IconPalette, IconTurn, IconUsers } from "./components/ui/icons";

type TabId = "match" | "roster" | "schedule" | "records" | "branding";

const TABS: Array<{ id: TabId; label: string; Ico: (p: { size?: number }) => JSX.Element }> = [
  { id: "match", label: "Match Day", Ico: IconFlag },
  { id: "roster", label: "Roster", Ico: IconUsers },
  { id: "schedule", label: "Schedule", Ico: IconCalendar },
  { id: "records", label: "Records", Ico: IconBook },
  { id: "branding", label: "Branding", Ico: IconPalette },
];

const buildInitialRounds = (matches: Match[]): Record<string, Round[]> => {
  const initial: Record<string, Round[]> = {};
  for (const m of matches) {
    const rounds = getRoundsForMatch(m.matchId);
    if (rounds.length > 0) initial[m.matchId] = rounds;
  }
  return initial;
};

const buildInitialSnacks = (matches: Match[]): Record<string, SnackSlot[]> => {
  const initial: Record<string, SnackSlot[]> = {};
  for (const m of matches) {
    const slots = getSnackSlotsForMatch(m.matchId);
    if (slots.length > 0) initial[m.matchId] = slots;
  }
  return initial;
};

export default function AtTheTurnApp() {
  const [tab, setTab] = useState<TabId>("match");
  const [team, setTeam] = useState<Team>(() => getTeam(TEAM_ID));
  const [players, setPlayers] = useState<Player[]>(() => getPlayers(TEAM_ID));
  const [parents, setParents] = useState<Parent[]>(() => getParents(TEAM_ID));
  const [matches] = useState<Match[]>(() => getMatches(TEAM_ID));
  const [rounds, setRounds] = useState<Record<string, Round[]>>(() => buildInitialRounds(matches));
  const [snacks, setSnacks] = useState<Record<string, SnackSlot[]>>(() => buildInitialSnacks(matches));
  const [records, setRecords] = useState<ProgramRecord[]>(() => getRecords(TEAM_ID));
  const [awards] = useState<Award[]>(() => getAwards(TEAM_ID));
  const [seasons, setSeasons] = useState<SeasonSummary[]>(() => getSeasons(TEAM_ID));
  const [seasonClosed, setSeasonClosed] = useState(false);
  const [closeSeasonBlocking, setCloseSeasonBlocking] = useState<string[]>([]);
  const [booting, setBooting] = useState(true);
  const [role, setRole] = useState<Role>("coach");

  const currentParent = parents.find((pa) => pa.parentId === DEMO_PARENT_ID);
  const linkedPlayerIds = role === "parent" ? currentParent?.linkedPlayerIds ?? [] : [];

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

  const handleCloseSeason = () => {
    const allRounds = Object.values(rounds).flat();
    const result = closeSeasonPure(team.currentSeason, TEAM_ID, matches, allRounds, team.settings, Timestamp.now());
    if (!result.ok) {
      setCloseSeasonBlocking(result.blocking);
      return;
    }
    setCloseSeasonBlocking([]);
    setSeasons([result.seasonSummary, ...seasons]);
    setRecords(result.records.length > 0 ? result.records : records);
    setSeasonClosed(true);
  };

  const theme = deriveTheme(team.branding.primaryColor);

  return (
    <div style={{
      minHeight: "100vh", color: T.paper, fontFamily: "Inter, system-ui, sans-serif",
      background: `radial-gradient(1200px 500px at 50% -10%, rgba(201,164,106,0.05), transparent 60%), ${T.steel}`,
      WebkitFontSmoothing: "antialiased",
    }}>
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

      {/* Role switcher — demo stand-in for Firebase Auth (handoff brief Step 4b) */}
      <div style={{ maxWidth: 560, margin: "0 auto", padding: "12px 18px 0" }}>
        <div style={{
          display: "flex", gap: 3, padding: 3, borderRadius: 10,
          background: "rgba(255,253,247,0.04)", border: "1px solid rgba(255,253,247,0.08)",
        }}>
          {([["coach", "Coach"], ["parent", "Parent"]] as const).map(([id, lbl]) => {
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
                {lbl}
              </button>
            );
          })}
        </div>
        {role === "parent" && currentParent && (
          <div className="att-fade" style={{ fontSize: 11, color: T.ironDeep, marginTop: 7, textAlign: "center", fontVariantNumeric: "tabular-nums" }}>
            Signed in as {currentParent.name} · parent of {currentParent.linkedPlayerIds.length} players
          </div>
        )}
      </div>

      {/* Content */}
      <div style={{ maxWidth: 560, margin: "0 auto", padding: "22px 18px 96px" }}>
        {tab === "roster" && <RosterView teamId={TEAM_ID} players={players} setPlayers={setPlayers} parents={parents} setParents={setParents} theme={theme} />}
        {tab === "match" && <MatchDayView matches={matches} rounds={rounds} setRounds={setRounds} theme={theme} booting={booting} role={role} linkedPlayerIds={linkedPlayerIds} />}
        {tab === "schedule" && <ScheduleView matches={matches} snacks={snacks} setSnacks={setSnacks} />}
        {tab === "records" && <RecordBookView records={records} awards={awards} seasons={seasons} onCloseSeason={handleCloseSeason} seasonClosed={seasonClosed} role={role} blocking={closeSeasonBlocking} />}
        {tab === "branding" && <BrandingView team={team} setTeam={setTeam} theme={theme} />}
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
