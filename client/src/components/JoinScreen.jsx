import { useState } from 'react';
import { joinGame, submitLeadSignup } from '../api';
import AppLogo from './AppLogo';

export default function JoinScreen({ onJoined }) {
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (marketingOptIn) {
      const normalizedEmail = email.trim().toLowerCase();
      if (!normalizedEmail) {
        setError('Enter an email address to opt in for sponsor offers.');
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        setError('Enter a valid email address to opt in for sponsor offers.');
        return;
      }
    }

    setLoading(true);
    try {
      const data = await joinGame(username.trim(), displayName.trim());

      if (marketingOptIn) {
        await submitLeadSignup(data.token, {
          email: email.trim().toLowerCase(),
          displayName: displayName.trim(),
        });
      }

      localStorage.setItem('trivia_token', data.token);
      localStorage.setItem('trivia_player', JSON.stringify(data.player));
      onJoined(data.token, data.player);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="join-screen">
      <div className="join-card">
        <AppLogo />
        <p className="subtitle">Test your sports knowledge and climb the leaderboard!</p>
        <form onSubmit={handleSubmit}>
          <div className="sponsor-optin-callout">
            <label className="sponsor-optin-toggle" htmlFor="marketingOptIn">
              <input
                id="marketingOptIn"
                type="checkbox"
                checked={marketingOptIn}
                onChange={(e) => setMarketingOptIn(e.target.checked)}
              />
              <span>Support our amazing sponsors and opt in to the email list for great discounts and special offers!</span>
            </label>
            {marketingOptIn && (
              <div className="form-group sponsor-optin-email">
                <label htmlFor="marketingEmail">Email Address</label>
                <input
                  id="marketingEmail"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required={marketingOptIn}
                />
              </div>
            )}
          </div>
          <div className="form-group">
            <label htmlFor="displayName">Display Name</label>
            <input
              id="displayName"
              type="text"
              placeholder="e.g. SportsGuru42"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={32}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="username">Username (used to save your progress)</label>
            <input
              id="username"
              type="text"
              placeholder="e.g. sportsGuru"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              maxLength={20}
              required
            />
          </div>
          {error && <p className="error">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Joining...' : 'Join Game'}
          </button>
        </form>
      </div>
    </div>
  );
}
