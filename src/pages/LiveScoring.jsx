import StubPage from '../components/StubPage.jsx'

export default function LiveScoring() {
  return (
    <StubPage
      eyebrow="Build Priority 2 of 5"
      title="Live Scoring"
      description="Parents enter scores hole-by-hole from the course. The coach sees a live leaderboard update in real time. This is the signature feature — the scorecard strip from the landing page hero should share the same visual language as this real UI."
      status="STUB · DEPENDS ON ROSTER"
    >
      {/* TODO: hole-by-hole score entry, live leaderboard,
          Firestore collection: matches/{matchId}/scores,
          color-coded cells per brand: gold = birdie, red = bogey */}
    </StubPage>
  )
}
