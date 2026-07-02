import StubPage from '../components/StubPage.jsx'

export default function Roster() {
  return (
    <StubPage
      eyebrow="Build Priority 1 of 5"
      title="Roster Management"
      description="Add players, link parent accounts, and manage the program roster in one place. This is the foundation every other feature depends on — Live Scoring needs players to score, Schedule needs a roster to notify, Record Book needs players to attribute records to."
      status="STUB · START HERE"
    >
      {/* TODO: player list, add/edit player form, parent linking,
          Firestore collection: teams/{teamId}/players */}
    </StubPage>
  )
}
