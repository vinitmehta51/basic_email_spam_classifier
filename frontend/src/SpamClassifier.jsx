import React, { useState } from 'react';

export default function SpamClassifier() {
  const [email, setEmail] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      setError('Please enter email text');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: email })
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Prediction failed');
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>Email Spam Classifier</h1>
        <p style={styles.subtitle}>Paste email content below to check if it's spam or legitimate</p>

        <form onSubmit={handleSubmit}>
          <textarea
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Paste email text here..."
            style={styles.textarea}
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.button,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? 'Classifying...' : 'Classify Email'}
          </button>
        </form>

        {error && (
          <div style={{ ...styles.alert, ...styles.alertError }}>
            {error}
          </div>
        )}

        {result && (
          <div style={{ ...styles.result, ...(result.prediction === 'spam' ? styles.resultSpam : styles.resultHam) }}>
            <div style={styles.predictionBadge}>
              {result.prediction === 'spam' ? 'SPAM' : 'LEGITIMATE'}
            </div>

            <div style={styles.probBar}>
              <div style={styles.probLabel}>
                <span>Spam</span>
                <span>{(result.probability.spam * 100).toFixed(1)}%</span>
              </div>
              <div style={styles.barTrack}>
                <div
                  style={{
                    ...styles.barFill,
                    width: `${(result.probability.spam * 100).toFixed(1)}%`,
                    background: result.prediction === 'spam' ? '#ef5350' : '#66bb6a'
                  }}
                />
              </div>
            </div>

            <div style={styles.probBar}>
              <div style={styles.probLabel}>
                <span>Ham</span>
                <span>{(result.probability.ham * 100).toFixed(1)}%</span>
              </div>
              <div style={styles.barTrack}>
                <div
                  style={{
                    ...styles.barFill,
                    width: `${(result.probability.ham * 100).toFixed(1)}%`,
                    background: '#66bb6a'
                  }}
                />
              </div>
            </div>

            <details style={styles.details}>
              <summary style={styles.detailsSummary}>View analyzed text</summary>
              <p style={styles.emailText}>{result.input_text}</p>
            </details>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '40px 20px',
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'center',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  },
  card: {
    background: 'white',
    borderRadius: '16px',
    padding: '40px',
    maxWidth: '640px',
    width: '100%',
    boxShadow: '0 24px 64px rgba(0,0,0,0.25)'
  },
  title: {
    margin: '0 0 6px',
    fontSize: '24px',
    fontWeight: '700',
    color: '#1a1a2e'
  },
  subtitle: {
    margin: '0 0 24px',
    fontSize: '14px',
    color: '#666'
  },
  textarea: {
    width: '100%',
    minHeight: '180px',
    padding: '14px',
    fontSize: '14px',
    border: '2px solid #e0e0e0',
    borderRadius: '10px',
    marginBottom: '14px',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
    resize: 'vertical',
    outline: 'none',
    transition: 'border-color 0.2s',
    lineHeight: '1.6'
  },
  button: {
    width: '100%',
    padding: '13px 24px',
    fontSize: '15px',
    fontWeight: '600',
    color: 'white',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    border: 'none',
    borderRadius: '10px',
    transition: 'opacity 0.2s',
    marginBottom: '20px'
  },
  alert: {
    padding: '14px 16px',
    borderRadius: '8px',
    marginBottom: '16px',
    fontSize: '14px'
  },
  alertError: {
    background: '#ffebee',
    color: '#c62828',
    border: '1px solid #ef9a9a'
  },
  result: {
    padding: '24px',
    borderRadius: '12px',
    marginTop: '8px'
  },
  resultSpam: {
    background: '#fff5f5',
    border: '2px solid #ef5350'
  },
  resultHam: {
    background: '#f1f8f1',
    border: '2px solid #66bb6a'
  },
  predictionBadge: {
    display: 'inline-block',
    fontSize: '13px',
    fontWeight: '700',
    letterSpacing: '0.08em',
    padding: '4px 12px',
    borderRadius: '20px',
    background: 'rgba(0,0,0,0.08)',
    marginBottom: '18px',
    color: '#333'
  },
  probBar: {
    marginBottom: '12px'
  },
  probLabel: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '13px',
    color: '#555',
    marginBottom: '4px'
  },
  barTrack: {
    height: '8px',
    background: '#e0e0e0',
    borderRadius: '4px',
    overflow: 'hidden'
  },
  barFill: {
    height: '100%',
    borderRadius: '4px',
    transition: 'width 0.5s ease'
  },
  details: {
    marginTop: '16px',
    fontSize: '13px'
  },
  detailsSummary: {
    cursor: 'pointer',
    color: '#667eea',
    fontWeight: '500'
  },
  emailText: {
    background: '#f5f5f5',
    padding: '12px',
    borderRadius: '8px',
    marginTop: '10px',
    fontSize: '13px',
    lineHeight: '1.7',
    maxHeight: '180px',
    overflowY: 'auto',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word'
  }
};
