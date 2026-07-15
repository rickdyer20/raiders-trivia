import { useEffect, useState } from 'react';
import {
  createAdminLiveSession,
  endAdminLiveSession,
  getAdminLiveState,
  getAdminSports,
  startAdminLiveSession,
} from '../api';

export default function AdminPanel({ adminKey, onAdminKeyChange }) {
  const [draftKey, setDraftKey] = useState(adminKey || '');
  const [showAdminKey, setShowAdminKey] = useState(false);
  const [sports, setSports] = useState([]);
  const [sessionState, setSessionState] = useState(null);
  const [sport, setSport] = useState('');
  const [questionCount, setQuestionCount] = useState(10);
  const [timeLimitSeconds, setTimeLimitSeconds] = useState(60);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sportsLoading, setSportsLoading] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);

  function isForbiddenError(err) {
    return err?.status === 403 || err?.message === 'Forbidden';
  }

  function getAdminErrorMessage(err) {
    if (isForbiddenError(err)) {
      return 'That admin key was rejected. Check the key and try again.';
    }

    return err?.message || 'Admin request failed';
  }

  async function loadAdminState(key) {
    if (!key) return;
    setLoading(true);
    setError('');
    try {
      const adminState = await getAdminLiveState(key);
      setSessionState(adminState);
      setAccessDenied(false);
    } catch (err) {
      if (isForbiddenError(err)) {
        setAccessDenied(true);
        setSessionState(null);
      }
      setError(getAdminErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function loadSports(key) {
    if (!key) return;
    setSportsLoading(true);
    setError('');
    try {
      const sportOptions = await getAdminSports(key);
      setSports(sportOptions);
      setAccessDenied(false);
    } catch (err) {
      if (isForbiddenError(err)) {
        setAccessDenied(true);
        setSports([]);
      }
      setError(getAdminErrorMessage(err));
    } finally {
      setSportsLoading(false);
    }
  }

  async function handleUnlockAdmin(e) {
    e.preventDefault();
    const nextKey = draftKey.trim();

    if (!nextKey) {
      setError('Enter the admin key.');
      return;
    }

    setLoading(true);
    setSportsLoading(true);
    setError('');
    setAccessDenied(false);

    try {
      const [sportOptions, adminState] = await Promise.all([
        getAdminSports(nextKey),
        getAdminLiveState(nextKey),
      ]);

      setSports(sportOptions);
      setSessionState(adminState);
      onAdminKeyChange(nextKey);
    } catch (err) {
      setSports([]);
      setSessionState(null);
      setAccessDenied(isForbiddenError(err));
      setError(getAdminErrorMessage(err));
    } finally {
      setLoading(false);
      setSportsLoading(false);
    }
  }

  useEffect(() => {
    setDraftKey(adminKey || '');
  }, [adminKey]);

  useEffect(() => {
    if (!adminKey) {
      setAccessDenied(false);
      setSports([]);
      setSessionState(null);
      setSport('');
      return;
    }

    loadAdminState(adminKey);
    loadSports(adminKey);
  }, [adminKey]);

  useEffect(() => {
    if (sports.length === 0) {
      setSport('');
      return;
    }

    if (!sport || !sports.some((item) => item.sport === sport)) {
      setSport(sports[0].sport);
    }
  }, [sports, sport]);

  async function handleCreateSession(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await createAdminLiveSession(adminKey, {
        sport,
        questionCount: Number(questionCount),
        timeLimitSeconds: Number(timeLimitSeconds),
      });
      await loadAdminState(adminKey);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleStart() {
    if (!sessionState?.session?.id) return;
    setLoading(true);
    setError('');
    try {
      await startAdminLiveSession(adminKey, sessionState.session.id);
      await loadAdminState(adminKey);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleEnd() {
    if (!sessionState?.session?.id) return;
    setLoading(true);
    setError('');
    try {
      await endAdminLiveSession(adminKey, sessionState.session.id);
      await loadAdminState(adminKey);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (!adminKey || accessDenied) {
    return (
      <div className="admin-panel">
        <h2>Game Admin</h2>
        <p className="admin-copy">
          {accessDenied
            ? 'The saved admin key did not work. Enter the correct key to retry admin access.'
            : 'Enter the admin key to configure and run a live crowd game.'}
        </p>
        <form className="admin-key-form" onSubmit={handleUnlockAdmin}>
          <div className="admin-key-row">
            <div className="admin-key-input-wrap">
              <input
                type={showAdminKey ? 'text' : 'password'}
                value={draftKey}
                onChange={(e) => setDraftKey(e.target.value)}
                placeholder="Admin key"
                disabled={loading || sportsLoading}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                inputMode="text"
                aria-invalid={accessDenied ? 'true' : 'false'}
              />
              <button
                className="btn-secondary admin-key-visibility"
                type="button"
                onClick={() => setShowAdminKey((current) => !current)}
                disabled={loading || sportsLoading}
              >
                {showAdminKey ? 'Hide' : 'Show'}
              </button>
            </div>
            <button className="btn-primary" type="submit" disabled={loading || sportsLoading || !draftKey.trim()}>
              {accessDenied ? 'Retry Admin Access' : 'Unlock Admin'}
            </button>
            {adminKey && (
              <button className="btn-secondary" type="button" onClick={() => onAdminKeyChange('')} disabled={loading || sportsLoading}>
                Clear Key
              </button>
            )}
          </div>
          <p className={accessDenied ? 'admin-key-help error' : 'admin-key-help'}>
            {accessDenied
              ? 'The key was rejected. Double-check every character and try again.'
              : 'Tip: if your phone tries to autofill a password, delete it and type the admin key manually.'}
          </p>
        </form>
        {error && <p className="error">{error}</p>}
      </div>
    );
  }

  return (
    <div className="admin-panel">
      <div className="admin-panel-header">
        <div>
          <h2>Game Admin</h2>
          <p className="admin-copy">Configure a live sport session, then start it when the crowd is ready.</p>
        </div>
        <button className="btn-secondary" onClick={() => onAdminKeyChange('')}>
          Lock Admin
        </button>
      </div>

      <form className="admin-form" onSubmit={handleCreateSession}>
        <label>
          Sport
          <select value={sport} onChange={(e) => setSport(e.target.value)} disabled={loading || sportsLoading || sports.length === 0}>
            {sports.length === 0 && (
              <option value="">{sportsLoading ? 'Loading sports...' : 'No sports available'}</option>
            )}
            {sports.map((item) => (
              <option key={item.sport} value={item.sport}>
                {item.sport} ({item.count})
              </option>
            ))}
          </select>
        </label>
        <label>
          Questions
          <input
            type="number"
            min="1"
            max="50"
            value={questionCount}
            onChange={(e) => setQuestionCount(e.target.value)}
            disabled={loading}
          />
        </label>
        <label>
          Time Limit (seconds)
          <input
            type="number"
            min="10"
            max="1800"
            value={timeLimitSeconds}
            onChange={(e) => setTimeLimitSeconds(e.target.value)}
            disabled={loading}
          />
        </label>
        <button className="btn-primary" type="submit" disabled={loading || sportsLoading || !sport}>
          Create Session
        </button>
      </form>

      {sports.length > 0 && (
        <p className="admin-copy">Available sports: {sports.map((item) => item.sport).join(', ')}</p>
      )}

      {error && <p className="error">{error}</p>}

      {sessionState?.session && (
        <div className="admin-session-card">
          <h3>Current Session</h3>
          <p>{sessionState.session.sport} · {sessionState.session.questionCount} questions · {sessionState.session.timeLimitSeconds}s</p>
          <p>Status: <strong>{sessionState.session.status}</strong></p>
          <div className="admin-actions">
            <button className="btn-primary" onClick={handleStart} disabled={loading || sessionState.session.status === 'LIVE'}>
              Start Game
            </button>
            <button className="btn-secondary" onClick={handleEnd} disabled={loading || sessionState.session.status === 'CLOSED'}>
              End Game
            </button>
          </div>
        </div>
      )}

      {sessionState?.standings?.length > 0 && (
        <div className="admin-session-card">
          <h3>Top Live Results</h3>
          <ol className="admin-standings-list">
            {sessionState.standings.slice(0, 5).map((entry) => (
              <li key={entry.participantId}>
                <span>{entry.displayName}</span>
                <span>{entry.score} pts</span>
                <span>{entry.totalTimeDisplay || 'In progress'}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
