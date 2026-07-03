import type { Team } from "../types/schema";
import { DEFAULT_TEAM_SETTINGS } from "../lib/recordBook";

/**
 * Team is the root doc (`teams/{teamId}`) branding + confirmed scoring
 * settings live on. Mock data ported from AtTheTurn-App-v4.jsx MOCK_TEAM.
 * TODO(Firebase): swap for getDoc/updateDoc on `teams/${teamId}`.
 */
let MOCK_TEAMS: Record<string, Team> = {
  t1: {
    teamId: "t1",
    schoolName: "Lincoln High School",
    teamName: "Lincoln Girls Golf",
    currentSeason: "2027",
    branding: { primaryColor: "#7A1F2B", secondaryColor: "#C9A46A" },
    settings: DEFAULT_TEAM_SETTINGS,
    createdAt: "2023-06-01T00:00:00Z" as unknown as Team["createdAt"],
  },
};

export async function getTeam(teamId: string): Promise<Team> {
  return MOCK_TEAMS[teamId];
}

export async function updateTeam(teamId: string, patch: Partial<Team>): Promise<Team> {
  const next = { ...MOCK_TEAMS[teamId], ...patch };
  MOCK_TEAMS = { ...MOCK_TEAMS, [teamId]: next };
  return next;
}
