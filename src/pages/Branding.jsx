import StubPage from '../components/StubPage.jsx'

export default function Branding() {
  return (
    <StubPage
      eyebrow="Build Priority 3 of 5"
      title="Your Branding"
      description="Coach-facing controls for school colors, team name, and logo — so each program's version of AtTheTurn feels like their own, not a shared template. Applies to the team's public-facing Team Site and exports."
      status="STUB · DEPENDS ON ROSTER"
    >
      {/* TODO: color picker scoped to team theme overrides,
          logo upload to Firebase Storage, team name / school field,
          Firestore doc: teams/{teamId}.branding */}
    </StubPage>
  )
}
