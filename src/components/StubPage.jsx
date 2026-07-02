export default function StubPage({ eyebrow, title, description, status, children }) {
  return (
    <main style={styles.main}>
      <p style={styles.eyebrow}>{eyebrow}</p>
      <h1 style={styles.title}>{title}</h1>
      <p style={styles.description}>{description}</p>
      {status && <span style={styles.badge}>{status}</span>}
      {children && <div style={styles.body}>{children}</div>}
    </main>
  )
}

const styles = {
  main: {
    padding: 'var(--space-5) var(--space-4)',
    maxWidth: '720px',
  },
  eyebrow: {
    fontFamily: 'var(--font-mono)',
    color: 'var(--accent)',
    fontSize: '0.75rem',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    margin: 0,
  },
  title: {
    fontSize: '2rem',
    marginTop: 'var(--space-2)',
    marginBottom: 'var(--space-3)',
  },
  description: {
    color: 'var(--text-muted)',
    fontSize: '1rem',
    lineHeight: 1.6,
  },
  badge: {
    display: 'inline-block',
    marginTop: 'var(--space-4)',
    padding: '4px 10px',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--bg-surface)',
    color: 'var(--accent)',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
  },
  body: {
    marginTop: 'var(--space-4)',
  },
}
