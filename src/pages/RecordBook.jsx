import StubPage from '../components/StubPage.jsx'

export default function RecordBook() {
  return (
    <StubPage
      eyebrow="Build Priority 5 of 5 · Key Differentiator"
      title="Record Book"
      description="Auto-archives season history, records, and awards as matches complete — the feature that separates AtTheTurn from a generic scoring app. This is the gap that's currently holding back sharing the prototype link with early access signups, so treat it as the critical path once Live Scoring is producing real match data to archive."
      status="STUB · GATES PROTOTYPE SHARING"
    >
      {/* TODO: season archive view, program records (low round, etc.),
          award tracking, auto-generated from completed match data,
          Firestore collection: teams/{teamId}/seasons/{seasonId} */}
    </StubPage>
  )
}
