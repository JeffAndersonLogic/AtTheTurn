import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Nav from './components/Nav.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Roster from './pages/Roster.jsx'
import LiveScoring from './pages/LiveScoring.jsx'
import Schedule from './pages/Schedule.jsx'
import Branding from './pages/Branding.jsx'
import RecordBook from './pages/RecordBook.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <Nav />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/roster" element={<Roster />} />
        <Route path="/scoring" element={<LiveScoring />} />
        <Route path="/schedule" element={<Schedule />} />
        <Route path="/branding" element={<Branding />} />
        <Route path="/record-book" element={<RecordBook />} />
      </Routes>
    </BrowserRouter>
  )
}
