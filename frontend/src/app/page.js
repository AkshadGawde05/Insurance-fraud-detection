import Link from 'next/link';

export default function Home() {
  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>SafetyFirst Insurance System</h1>
        <p style={styles.subtitle}>Modern Claim Management Platform</p>
      </header>

      <div style={styles.actions}>
        <Link href="/login" style={styles.button}>
          Login to Portal
        </Link>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    fontFamily: 'Arial, sans-serif'
  },
  header: {
    marginBottom: '2rem',
    textAlign: 'center'
  },
  title: {
    fontSize: '2.5rem',
    color: '#333',
    marginBottom: '0.5rem'
  },
  subtitle: {
    fontSize: '1.2rem',
    color: '#666'
  },
  button: {
    display: 'inline-block',
    padding: '1rem 2rem',
    backgroundColor: '#0070f3',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '5px',
    fontSize: '1.2rem',
    transition: 'background 0.2s',
  }
};
