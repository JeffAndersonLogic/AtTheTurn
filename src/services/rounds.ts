import type { Round } from "../types/schema";
import { mkHoles, roundTotals } from "../lib/scoring";

/**
 * Mock data ported from AtTheTurn-App-v4.jsx MOCK_ROUNDS, denormalized
 * with totalScore/toPar via roundTotals so the mock behaves exactly like
 * a real Firestore doc would after a write.
 *
 * subscribeToRounds exists now, before Firebase is wired, so MatchDayView
 * calls it the same way it will once this becomes a real listener.
 * TODO(Firebase): replace the body of subscribeToRounds with
 * onSnapshot(collection(db, `teams/${teamId}/matches/${matchId}/rounds`), ...)
 * and replace updateHoleScore with an updateDoc using the
 * `holeScores.${hole}.strokes` dot-notation field path called out in the
 * schema doc's build notes.
 */
function withTotals(round: Omit<Round, "totalScore" | "toPar">): Round {
  const { strokes, toPar } = roundTotals(round.holeScores);
  return { ...round, totalScore: strokes, toPar };
}

let MOCK_ROUNDS: Record<string, Round[]> = {
  m2: [
    withTotals({ roundId: "p1", matchId: "m2", playerId: "p1", playerName: "Avery Collins", holeScores: mkHoles([4, 3, 5, 5, 4, 2]), status: "in_progress", enteredBy: "pa1", lastUpdated: "2027-04-15T19:40:00Z" as unknown as Round["lastUpdated"] }),
    withTotals({ roundId: "p2", matchId: "m2", playerId: "p2", playerName: "Maya Torres", holeScores: mkHoles([5, 3, 6, 4, 5, 3]), status: "in_progress", enteredBy: "pa2", lastUpdated: "2027-04-15T19:40:00Z" as unknown as Round["lastUpdated"] }),
    withTotals({ roundId: "p3", matchId: "m2", playerId: "p3", playerName: "Quinn Harper", holeScores: mkHoles([4, 4, 5, 4, 4]), status: "in_progress", enteredBy: "pa3", lastUpdated: "2027-04-15T19:40:00Z" as unknown as Round["lastUpdated"] }),
    withTotals({ roundId: "p4", matchId: "m2", playerId: "p4", playerName: "Riley Okafor", holeScores: mkHoles([6, 3, 5, 5]), status: "in_progress", enteredBy: "pa4", lastUpdated: "2027-04-15T19:40:00Z" as unknown as Round["lastUpdated"] }),
    withTotals({ roundId: "p6", matchId: "m2", playerId: "p6", playerName: "Jordan Whitfield", holeScores: mkHoles([4, 3]), status: "in_progress", enteredBy: "pa2", lastUpdated: "2027-04-15T19:40:00Z" as unknown as Round["lastUpdated"] }),
  ],
  m1: [
    withTotals({ roundId: "p1", matchId: "m1", playerId: "p1", playerName: "Avery Collins", holeScores: mkHoles([4, 3, 5, 5, 4, 3, 4, 5, 4]), status: "completed", enteredBy: "pa1", lastUpdated: "2027-04-08T20:10:00Z" as unknown as Round["lastUpdated"] }),
    withTotals({ roundId: "p2", matchId: "m1", playerId: "p2", playerName: "Maya Torres", holeScores: mkHoles([5, 3, 6, 4, 5, 3, 4, 6, 4]), status: "completed", enteredBy: "pa2", lastUpdated: "2027-04-08T20:10:00Z" as unknown as Round["lastUpdated"] }),
    withTotals({ roundId: "p3", matchId: "m1", playerId: "p3", playerName: "Quinn Harper", holeScores: mkHoles([4, 4, 5, 4, 4, 4, 5, 6, 5]), status: "completed", enteredBy: "pa3", lastUpdated: "2027-04-08T20:10:00Z" as unknown as Round["lastUpdated"] }),
    withTotals({ roundId: "p4", matchId: "m1", playerId: "p4", playerName: "Riley Okafor", holeScores: mkHoles([6, 3, 5, 5, 5, 4, 5, 6, 5]), status: "completed", enteredBy: "pa4", lastUpdated: "2027-04-08T20:10:00Z" as unknown as Round["lastUpdated"] }),
    withTotals({ roundId: "p5", matchId: "m1", playerId: "p5", playerName: "Sophie Lindqvist", holeScores: mkHoles([6, 4, 6, 6, 5, 4, 5, 7, 5]), status: "completed", enteredBy: "pa5", lastUpdated: "2027-04-08T20:10:00Z" as unknown as Round["lastUpdated"] }),
  ],
};

type RoundsListener = (rounds: Round[]) => void;
const listeners = new Map<string, Set<RoundsListener>>();

function notify(matchId: string) {
  listeners.get(matchId)?.forEach((cb) => cb(MOCK_ROUNDS[matchId] ?? []));
}

export async function getRoundsForMatch(matchId: string): Promise<Round[]> {
  return MOCK_ROUNDS[matchId] ?? [];
}

export async function getAllRounds(): Promise<Record<string, Round[]>> {
  return MOCK_ROUNDS;
}

/** Fires immediately with current data (mirrors onSnapshot's initial callback), then on every write. */
export function subscribeToRounds(matchId: string, callback: RoundsListener): () => void {
  if (!listeners.has(matchId)) listeners.set(matchId, new Set());
  listeners.get(matchId)!.add(callback);
  callback(MOCK_ROUNDS[matchId] ?? []);
  return () => listeners.get(matchId)?.delete(callback);
}

export async function updateHoleScore(matchId: string, roundId: string, hole: number, strokes: number | null): Promise<void> {
  const rounds = MOCK_ROUNDS[matchId];
  if (!rounds) return;
  const updated = rounds.map((r) => {
    if (r.roundId !== roundId) return r;
    const holeScores = { ...r.holeScores, [hole]: { ...r.holeScores[hole], strokes } };
    const { strokes: totalScore, toPar } = roundTotals(holeScores);
    return {
      ...r,
      holeScores,
      totalScore,
      toPar,
      lastUpdated: new Date().toISOString() as unknown as Round["lastUpdated"],
    };
  });
  MOCK_ROUNDS = { ...MOCK_ROUNDS, [matchId]: updated };
  notify(matchId);
}
