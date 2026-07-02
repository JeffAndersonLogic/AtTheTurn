import StubPage from '../components/StubPage.jsx'

export default function Schedule() {
  return (
    <StubPage
      eyebrow="Build Priority 4 of 5"
      title="Match Schedule & Snack Signup"
      description="Dates, times, courses, and directions in one place — replacing the GroupMe/SignUpGenius combo. Parents claim snack slots directly against a match date instead of a separate sign-up link."
      status="STUB · DEPENDS ON ROSTER"
    >
      {/* TODO: match list (date, course, time, address),
          snack slot claiming per match,
          Firestore collections: matches/{matchId}, matches/{matchId}/snackSlots */}
    </StubPage>
  )
}
