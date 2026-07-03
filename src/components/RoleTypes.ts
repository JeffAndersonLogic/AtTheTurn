// AtTheTurn — coach/parent role model (handoff brief Step 4b).
// `role` and `linkedPlayerIds` are demo stand-ins for Firebase Auth today:
// once wired, `role` comes from whether the signed-in uid matches a `coaches`
// or `parents` doc, and `linkedPlayerIds` comes from the parent's own doc.

export type Role = "coach" | "parent";
