import { useEffect, useState } from "react";
import type { Parent, Player } from "../types/schema";
import { addPlayer, archivePlayer, getPlayers } from "../services/players";
import { addParent, getParents } from "../services/parents";
import type { Theme } from "../lib/theme";
import { T, num } from "../lib/theme";
import { Avatar, Btn, Card, Eyebrow, Input, h2 } from "./ui/primitives";
import { IconPlus, IconUsers } from "./ui/Icons";

/* ============================================================
   FEATURE 1 — ROSTER MANAGEMENT
   Ported from AtTheTurn-App-v4.jsx RosterView, wired to
   services/players.ts + services/parents.ts instead of MOCK_* arrays.
   ============================================================ */
export default function RosterView({ teamId, theme }: { teamId: string; theme: Theme }) {
  const [players, setPlayers] = useState<Player[]>([]);
  const [parents, setParents] = useState<Parent[]>([]);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ first: "", last: "", grade: "9", parentName: "", parentEmail: "" });

  useEffect(() => {
    getPlayers(teamId).then(setPlayers);
    getParents(teamId).then(setParents);
  }, [teamId]);

  const handleAddPlayer = async () => {
    if (!form.first || !form.last) return;
    const pid = `p${Date.now()}`;
    let parentIds: string[] = [];
    if (form.parentName) {
      const paid = `pa${Date.now()}`;
      const parent = await addParent({ parentId: paid, teamId, name: form.parentName, email: form.parentEmail, linkedPlayerIds: [pid] });
      setParents((prev) => [...prev, parent]);
      parentIds = [paid];
    }
    const player = await addPlayer({
      playerId: pid, teamId, firstName: form.first, lastName: form.last,
      grade: Number(form.grade) as Player["grade"], graduationYear: 2027 + (12 - Number(form.grade)),
      parentIds, active: true, joinedDate: new Date().toISOString() as unknown as Player["joinedDate"],
    });
    setPlayers((prev) => [...prev, player]);
    setForm({ first: "", last: "", grade: "9", parentName: "", parentEmail: "" });
    setAdding(false);
  };

  const handleArchive = async (playerId: string) => {
    await archivePlayer(playerId);
    setPlayers((prev) => prev.map((x) => (x.playerId === playerId ? { ...x, active: false } : x)));
  };

  return (
    <div className="att-fade">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 18 }}>
        <div>
          <Eyebrow>Roster</Eyebrow>
          <h2 style={h2}>Your program</h2>
          <div style={{ color: T.iron, fontSize: 13, marginTop: 3, ...num }}>
            {players.filter((p) => p.active).length} active players · {parents.length} linked parents
          </div>
        </div>
        <Btn primary small onClick={() => setAdding(!adding)}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            {!adding && <IconPlus size={14} />}{adding ? "Cancel" : "Add player"}
          </span>
        </Btn>
      </div>

      {adding && (
        <Card style={{ marginBottom: 14 }} className="att-fade">
          <div style={{ display: "grid", gap: 10 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <Input placeholder="First name" value={form.first} onChange={(e) => setForm({ ...form, first: e.target.value })} />
              <Input placeholder="Last name" value={form.last} onChange={(e) => setForm({ ...form, last: e.target.value })} />
            </div>
            <select value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })}
              style={{
                background: T.steelDeep, border: "1px solid rgba(255,253,247,0.12)", borderRadius: 9,
                color: T.paper, padding: "11px 13px", fontSize: 14, fontFamily: "Inter",
                boxShadow: "inset 0 1px 3px rgba(0,0,0,0.35)",
              }}>
              {[9, 10, 11, 12].map((g) => <option key={g} value={g}>Grade {g}</option>)}
            </select>
            <Input placeholder="Parent name (optional)" value={form.parentName} onChange={(e) => setForm({ ...form, parentName: e.target.value })} />
            <Input placeholder="Parent email" value={form.parentEmail} onChange={(e) => setForm({ ...form, parentEmail: e.target.value })} />
            <Btn primary onClick={handleAddPlayer}>Add to roster</Btn>
          </div>
        </Card>
      )}

      <div style={{ display: "grid", gap: 10 }}>
        {players.filter((p) => p.active).map((p) => {
          const linked = parents.filter((pa) => p.parentIds.includes(pa.parentId));
          return (
            <Card key={p.playerId} style={{ display: "flex", alignItems: "center", gap: 14, padding: "13px 16px" }}>
              <Avatar first={p.firstName} last={p.lastName} theme={theme} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 15, letterSpacing: "-0.01em" }}>{p.firstName} {p.lastName}</div>
                <div style={{ color: T.iron, fontSize: 12, marginTop: 3, display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", ...num }}>
                  Grade {p.grade} · Class of {p.graduationYear}
                  {linked.length > 0 && (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: T.ironDeep }}>
                      <IconUsers size={12} style={{ display: "inline-block" }} /> {linked.map((l) => l.name).join(", ")}
                    </span>
                  )}
                </div>
              </div>
              <button className="att-press"
                onClick={() => handleArchive(p.playerId)}
                style={{
                  background: "none", border: "1px solid rgba(255,253,247,0.1)", borderRadius: 7,
                  color: T.ironDeep, fontSize: 11.5, fontWeight: 600, cursor: "pointer", padding: "5px 10px",
                }}>
                Archive
              </button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
