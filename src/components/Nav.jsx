import { NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/roster', label: 'Roster' },
  { to: '/scoring', label: 'Live Scoring' },
  { to: '/schedule', label: 'Schedule & Snacks' },
  { to: '/branding', label: 'Branding' },
  { to: '/record-book', label: 'Record Book' },
]

export default function Nav() {
  return (
    <nav style={styles.nav}>
      <div style={styles.wordmark}>
        At<span style={{ color: 'var(--accent)' }}>The</span>Turn
      </div>
      <div style={styles.links}>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            style={({ isActive }) => ({
              ...styles.link,
              color: isActive ? 'var(--accent)' : 'var(--text-primary)',
            })}
          >
            {link.label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

const styles = {
  nav: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 'var(--space-3) var(--space-4)',
    borderBottom: '1px solid var(--bg-surface)',
    flexWrap: 'wrap',
    gap: 'var(--space-3)',
  },
  wordmark: {
    fontFamily: 'var(--font-display)',
    fontWeight: 800,
    fontSize: '1.1rem',
  },
  links: {
    display: 'flex',
    gap: 'var(--space-4)',
    flexWrap: 'wrap',
  },
  link: {
    textDecoration: 'none',
    fontFamily: 'var(--font-body)',
    fontWeight: 500,
    fontSize: '0.9rem',
  },
}
