import { useEffect, useState } from 'react';
import {
  assignAdminSessionSponsors,
  createAdminSponsor,
  createAdminLiveSession,
  endAdminLiveSession,
  getAdminLiveState,
  getAdminSponsors,
  getAdminSports,
  startAdminLiveSession,
  updateAdminSponsor,
} from '../api';

export default function AdminPanel({ adminKey, onAdminKeyChange }) {
  const [draftKey, setDraftKey] = useState(adminKey || '');
  const [showAdminKey, setShowAdminKey] = useState(false);
  const [sports, setSports] = useState([]);
  const [sessionState, setSessionState] = useState(null);
  const [sport, setSport] = useState('');
  const [questionCount, setQuestionCount] = useState(10);
  const [timeLimitSeconds, setTimeLimitSeconds] = useState(60);
  const [sponsorState, setSponsorState] = useState({ sponsors: [], currentSessionId: null, currentSessionStatus: null });
  const [selectedSessionSponsorIds, setSelectedSessionSponsorIds] = useState([]);
  const [sponsorForm, setSponsorForm] = useState({
    id: null,
    name: '',
    imageUrl: '',
    headline: '',
    offerText: '',
    signupBlurb: '',
    isActive: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sponsorMessage, setSponsorMessage] = useState('');
  const [sportsLoading, setSportsLoading] = useState(false);
  const [sponsorsLoading, setSponsorsLoading] = useState(false);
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

  async function loadSponsors(key) {
    if (!key) return;
    setSponsorsLoading(true);
    setError('');
    try {
      const data = await getAdminSponsors(key);
      setSponsorState(data);
      const selected = data.sponsors
        .filter((sponsor) => sponsor.assignedToCurrentSession)
        .sort((a, b) => a.id - b.id)
        .map((sponsor) => sponsor.id);
      setSelectedSessionSponsorIds(selected);
      setAccessDenied(false);
    } catch (err) {
      if (isForbiddenError(err)) {
        setAccessDenied(true);
        setSponsorState({ sponsors: [], currentSessionId: null, currentSessionStatus: null });
      }
      setError(getAdminErrorMessage(err));
    } finally {
      setSponsorsLoading(false);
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
      await loadSponsors(nextKey);
      onAdminKeyChange(nextKey);
    } catch (err) {
      setSports([]);
      setSessionState(null);
      setSponsorState({ sponsors: [], currentSessionId: null, currentSessionStatus: null });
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
      setSponsorState({ sponsors: [], currentSessionId: null, currentSessionStatus: null });
      setSelectedSessionSponsorIds([]);
      return;
    }

    loadAdminState(adminKey);
    loadSports(adminKey);
    loadSponsors(adminKey);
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
      await loadSponsors(adminKey);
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
      await loadSponsors(adminKey);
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
      await loadSponsors(adminKey);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function resetSponsorForm() {
    setSponsorForm({
      id: null,
      name: '',
      imageUrl: '',
      headline: '',
      offerText: '',
      signupBlurb: '',
      isActive: true,
    });
  }

  function beginEditSponsor(sponsor) {
    setSponsorForm({
      id: sponsor.id,
      name: sponsor.name,
      imageUrl: sponsor.imageUrl || '',
      headline: sponsor.headline,
      offerText: sponsor.offerText,
      signupBlurb: sponsor.signupBlurb,
      isActive: sponsor.isActive,
    });
    setSponsorMessage('Editing sponsor. Update fields and save changes.');
  }

  async function handleSponsorSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSponsorMessage('');
    try {
      const payload = {
        name: sponsorForm.name,
        imageUrl: sponsorForm.imageUrl,
        headline: sponsorForm.headline,
        offerText: sponsorForm.offerText,
        signupBlurb: sponsorForm.signupBlurb,
        isActive: sponsorForm.isActive,
      };

      if (sponsorForm.id) {
        await updateAdminSponsor(adminKey, sponsorForm.id, payload);
        setSponsorMessage('Sponsor updated.');
      } else {
        await createAdminSponsor(adminKey, payload);
        setSponsorMessage('Sponsor created.');
      }

      resetSponsorForm();
      await loadSponsors(adminKey);
      await loadAdminState(adminKey);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function toggleSessionSponsorSelection(sponsorId) {
    setSelectedSessionSponsorIds((prev) => {
      if (prev.includes(sponsorId)) {
        return prev.filter((id) => id !== sponsorId);
      }

      return [...prev, sponsorId];
    });
  }

  async function handleSaveSessionSponsors() {
    if (!sessionState?.session?.id) return;
    setLoading(true);
    setError('');
    setSponsorMessage('');
    try {
      await assignAdminSessionSponsors(adminKey, sessionState.session.id, selectedSessionSponsorIds);
      setSponsorMessage('Session sponsor rotation updated.');
      await loadSponsors(adminKey);
      await loadAdminState(adminKey);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const activeSponsors = sponsorState.sponsors.filter((sponsor) => sponsor.isActive);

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

      <div className="admin-session-card">
        <h3>Sponsor Ops</h3>
        <p className="admin-copy">
          Prospect, track, and publish sponsor cards that appear during live quiz questions.
        </p>

        <form className="admin-sponsor-form" onSubmit={handleSponsorSubmit}>
          <label>
            Sponsor Name
            <input
              type="text"
              value={sponsorForm.name}
              onChange={(e) => setSponsorForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Sponsor name"
              required
              disabled={loading || sponsorsLoading}
            />
          </label>
          <label>
            Logo URL
            <input
              type="url"
              value={sponsorForm.imageUrl}
              onChange={(e) => setSponsorForm((prev) => ({ ...prev, imageUrl: e.target.value }))}
              placeholder="https://..."
              disabled={loading || sponsorsLoading}
            />
          </label>
          <label>
            Headline
            <input
              type="text"
              value={sponsorForm.headline}
              onChange={(e) => setSponsorForm((prev) => ({ ...prev, headline: e.target.value }))}
              placeholder="Promotional headline"
              required
              disabled={loading || sponsorsLoading}
            />
          </label>
          <label>
            Offer Text
            <input
              type="text"
              value={sponsorForm.offerText}
              onChange={(e) => setSponsorForm((prev) => ({ ...prev, offerText: e.target.value }))}
              placeholder="Offer details"
              required
              disabled={loading || sponsorsLoading}
            />
          </label>
          <label>
            Signup Blurb
            <input
              type="text"
              value={sponsorForm.signupBlurb}
              onChange={(e) => setSponsorForm((prev) => ({ ...prev, signupBlurb: e.target.value }))}
              placeholder="Email signup prompt"
              required
              disabled={loading || sponsorsLoading}
            />
          </label>
          <label className="admin-inline-toggle">
            <input
              type="checkbox"
              checked={sponsorForm.isActive}
              onChange={(e) => setSponsorForm((prev) => ({ ...prev, isActive: e.target.checked }))}
              disabled={loading || sponsorsLoading}
            />
            Active Sponsor
          </label>
          <div className="admin-actions">
            <button className="btn-primary" type="submit" disabled={loading || sponsorsLoading}>
              {sponsorForm.id ? 'Save Sponsor Changes' : 'Add Sponsor'}
            </button>
            {sponsorForm.id ? (
              <button className="btn-secondary" type="button" onClick={resetSponsorForm} disabled={loading || sponsorsLoading}>
                Cancel Edit
              </button>
            ) : null}
          </div>
        </form>

        {sponsorMessage ? <p className="admin-copy">{sponsorMessage}</p> : null}

        <div className="admin-sponsor-list">
          {sponsorState.sponsors.map((sponsor) => (
            <div key={sponsor.id} className="admin-sponsor-item">
              <div>
                <p><strong>{sponsor.name}</strong> {sponsor.isActive ? '(Active)' : '(Inactive)'}</p>
                <p>{sponsor.headline}</p>
                <p>Leads: {sponsor.leadCount} · Active sessions: {sponsor.activeSessionCount}</p>
              </div>
              <button className="btn-secondary" type="button" onClick={() => beginEditSponsor(sponsor)} disabled={loading || sponsorsLoading}>
                Edit
              </button>
            </div>
          ))}
          {sponsorState.sponsors.length === 0 && !sponsorsLoading ? <p className="admin-copy">No sponsors found.</p> : null}
        </div>

        {sessionState?.session ? (
          <div className="admin-session-sponsors">
            <h4>Current Session Sponsor Rotation</h4>
            <p className="admin-copy">Select 1-8 active sponsors to display across live questions.</p>
            <div className="admin-sponsor-grid">
              {activeSponsors.map((sponsor) => (
                <label key={sponsor.id} className="admin-sponsor-checkbox">
                  <input
                    type="checkbox"
                    checked={selectedSessionSponsorIds.includes(sponsor.id)}
                    onChange={() => toggleSessionSponsorSelection(sponsor.id)}
                    disabled={loading || sponsorsLoading}
                  />
                  <span>{sponsor.name}</span>
                </label>
              ))}
            </div>
            <div className="admin-actions">
              <button
                className="btn-primary"
                type="button"
                onClick={handleSaveSessionSponsors}
                disabled={loading || sponsorsLoading || selectedSessionSponsorIds.length < 1 || selectedSessionSponsorIds.length > 8}
              >
                Save Session Sponsors
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
