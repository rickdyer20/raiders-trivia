import { useEffect, useMemo, useState } from 'react';
import { submitLeadSignup, submitLiveAnswer } from '../api';
import { getSocket } from '../socket';
import gapcoLogo from '../assets/GAPCO.png';
import lithiaToyotaLogo from '../assets/Lithia Toyota.png';
import redRobinLogo from '../assets/Red Robin.png';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];
const OPTION_KEYS = ['optionA', 'optionB', 'optionC', 'optionD'];
const SPONSOR_LOGO_ROTATION = [gapcoLogo, lithiaToyotaLogo, redRobinLogo];

function getSponsorImage(sponsor) {
  if (!sponsor) return null;
  if (sponsor.imageUrl) return sponsor.imageUrl;

  const index = Number.isInteger(sponsor.orderIndex) ? sponsor.orderIndex : 0;
  return SPONSOR_LOGO_ROTATION[index % SPONSOR_LOGO_ROTATION.length];
}

export default function LiveQuizPanel({ token, session, questions, sponsors, participant, onSessionRefresh }) {
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [leadMessage, setLeadMessage] = useState('');
  const [leadLoading, setLeadLoading] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(null);

  useEffect(() => {
    if (!session?.deadline) {
      setRemainingSeconds(null);
      return undefined;
    }

    function updateRemaining() {
      const ms = new Date(session.deadline).getTime() - Date.now();
      setRemainingSeconds(Math.max(0, Math.ceil(ms / 1000)));
    }

    updateRemaining();
    const timer = window.setInterval(updateRemaining, 250);
    return () => window.clearInterval(timer);
  }, [session?.deadline]);

  const activeQuestionIndex = useMemo(() => {
    const firstUnanswered = questions.findIndex((question) => !question.answer);
    return firstUnanswered === -1 ? Math.max(questions.length - 1, 0) : firstUnanswered;
  }, [questions]);

  const activeQuestion = questions[activeQuestionIndex];
  const sponsor = sponsors.length > 0 ? sponsors[activeQuestionIndex % sponsors.length] : null;
  const fallbackSponsor = sponsors[0] || null;
  const sponsorImage = getSponsorImage(sponsor);
  const fallbackSponsorImage = getSponsorImage(fallbackSponsor);
  const answeredCount = participant?.answeredCount || questions.filter((question) => question.answer).length;
  const isCompleted = !!participant?.completedAt || answeredCount >= (session?.questionCount || questions.length);
  const feedbackForActiveQuestion =
    feedback && activeQuestion && feedback.questionId === activeQuestion.id ? feedback : null;

  async function submitLeadForSponsor(e, sponsorId = null) {
    e.preventDefault();
    setLeadLoading(true);
    setLeadMessage('');
    try {
      await submitLeadSignup(token, {
        email,
        sponsorId,
      });
      setLeadMessage('Thanks — watch for sponsor discounts by email.');
      setEmail('');
      await onSessionRefresh();
    } catch (err) {
      setLeadMessage(err.message);
    } finally {
      setLeadLoading(false);
    }
  }

  async function handleAnswer(option) {
    if (!activeQuestion || activeQuestion.answer || loading || session?.status !== 'LIVE') return;
    setLoading(true);
    try {
      const result = await submitLiveAnswer(token, activeQuestion.id, option);
      setFeedback({ ...result, questionId: activeQuestion.id });
      const socket = getSocket();
      if (socket) socket.emit('live:answer-submitted');
      await onSessionRefresh();
    } catch (err) {
      setFeedback({ error: err.message });
    } finally {
      setLoading(false);
    }
  }

  async function handleLeadSignup(e) {
    return submitLeadForSponsor(e, sponsor?.id || null);
  }

  if (!session) {
    return (
      <div className="live-empty-state">
        <h2>No live event is ready yet</h2>
        <p>Wait for the game administrator to create and start the crowd trivia round.</p>
      </div>
    );
  }

  if (session.status === 'DRAFT') {
    return (
      <div className="live-quiz-layout">
        <div className="live-empty-state">
          <h2>{session.sport} live trivia is being prepared</h2>
          <p>The game admin has created the session. Watch for the start announcement.</p>
        </div>
        <aside className="sponsor-panel">
          <h3>Sponsor Spotlight</h3>
          {fallbackSponsor ? (
            <>
              {fallbackSponsorImage ? <img className="sponsor-image" src={fallbackSponsorImage} alt={fallbackSponsor.name} /> : null}
              <p className="sponsor-name">{fallbackSponsor.name}</p>
              <p className="sponsor-headline">{fallbackSponsor.headline}</p>
              <p className="sponsor-offer">{fallbackSponsor.offerText}</p>
              <form className="sponsor-signup" onSubmit={(e) => submitLeadForSponsor(e, fallbackSponsor.id)}>
                <label htmlFor="draftLeadEmail">Get sponsor discounts by email</label>
                <input
                  id="draftLeadEmail"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
                <button className="btn-primary" type="submit" disabled={leadLoading}>
                  {leadLoading ? 'Submitting...' : 'Sign Up'}
                </button>
              </form>
              {leadMessage && <p className="sponsor-message">{leadMessage}</p>}
              <p className="sponsor-copy">{fallbackSponsor.signupBlurb}</p>
            </>
          ) : (
            <>
              <p className="sponsor-copy">Sponsor offers are loading. Join the list now to get game-day discounts.</p>
              <form className="sponsor-signup" onSubmit={(e) => submitLeadForSponsor(e, null)}>
                <label htmlFor="draftLeadEmailFallback">Get sponsor discounts by email</label>
                <input
                  id="draftLeadEmailFallback"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
                <button className="btn-primary" type="submit" disabled={leadLoading}>
                  {leadLoading ? 'Submitting...' : 'Sign Up'}
                </button>
              </form>
              {leadMessage && <p className="sponsor-message">{leadMessage}</p>}
            </>
          )}
        </aside>
      </div>
    );
  }

  if (!activeQuestion) {
    return (
      <div className="live-empty-state">
        <h2>No questions loaded</h2>
        <p>This session does not have playable questions yet.</p>
      </div>
    );
  }

  return (
    <div className="live-quiz-layout">
      <div className="quiz-panel live-quiz-panel">
        <div className="quiz-progress">
          <span>
            {session.sport} · Question {Math.min(activeQuestionIndex + 1, questions.length)} of {questions.length}
          </span>
          <span className="category-badge">{activeQuestion.category}</span>
          <span>
            {answeredCount} answered · {remainingSeconds === null ? `${session.timeLimitSeconds}s` : `${remainingSeconds}s left`}
          </span>
        </div>

        <div className="question-card">
          <p className="question-text">{activeQuestion.text}</p>
          <div className="options-grid">
            {OPTION_LABELS.map((label, index) => {
              const key = OPTION_KEYS[index];
              const existingAnswer = activeQuestion.answer;
              const isSelected = existingAnswer?.selectedOption === label;
              const isCorrect = feedbackForActiveQuestion?.correctOption === label || (existingAnswer?.isCorrect && isSelected);
              let className = 'option-btn';
              if (existingAnswer || feedbackForActiveQuestion?.correctOption) {
                if (isCorrect) className += ' correct';
                else if (isSelected) className += ' wrong';
                else className += ' disabled';
              }
              return (
                <button
                  key={label}
                  className={className}
                  onClick={() => handleAnswer(label)}
                  disabled={loading || !!activeQuestion.answer || session.status !== 'LIVE' || isCompleted}
                >
                  <span className="option-label">{label}</span>
                  {activeQuestion[key]}
                </button>
              );
            })}
          </div>

          {feedback?.error && <div className="feedback feedback-info">{feedback.error}</div>}
          {feedback && !feedback.error && (
            <div className={`feedback ${feedback.isCorrect ? 'feedback-correct' : 'feedback-wrong'}`}>
              {feedback.isCorrect
                ? `Correct! +${feedback.scoreChange} pts`
                : `Wrong. The answer was ${feedback.correctOption}.`}
              <span className="total-score">
                {feedback.completed && feedback.totalTimeMs
                  ? `Finish time recorded`
                  : 'Standings update instantly'}
              </span>
            </div>
          )}

          {isCompleted && (
            <div className="feedback feedback-correct">
              You finished the live round.
              <span className="total-score">Tie-breaker uses total finish time.</span>
            </div>
          )}
        </div>
      </div>

      <aside className="sponsor-panel">
        <h3>Sponsor Spotlight</h3>
        {sponsor ? (
          <>
            {sponsorImage ? <img className="sponsor-image" src={sponsorImage} alt={sponsor.name} /> : null}
            <p className="sponsor-name">{sponsor.name}</p>
            <p className="sponsor-headline">{sponsor.headline}</p>
            <p className="sponsor-offer">{sponsor.offerText}</p>
            <form className="sponsor-signup" onSubmit={handleLeadSignup}>
              <label htmlFor="leadEmail">Get sponsor discounts by email</label>
              <input
                id="leadEmail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
              <button className="btn-primary" type="submit" disabled={leadLoading}>
                {leadLoading ? 'Submitting...' : 'Sign Up'}
              </button>
            </form>
            {leadMessage && <p className="sponsor-message">{leadMessage}</p>}
            <p className="sponsor-copy">{sponsor.signupBlurb}</p>
          </>
        ) : (
          <>
            <p className="sponsor-copy">Sponsor offers are loading. Join the list now to get game-day discounts.</p>
            <form className="sponsor-signup" onSubmit={(e) => submitLeadForSponsor(e, null)}>
              <label htmlFor="fallbackLeadEmail">Get sponsor discounts by email</label>
              <input
                id="fallbackLeadEmail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
              <button className="btn-primary" type="submit" disabled={leadLoading}>
                {leadLoading ? 'Submitting...' : 'Sign Up'}
              </button>
            </form>
            {leadMessage && <p className="sponsor-message">{leadMessage}</p>}
          </>
        )}
      </aside>
    </div>
  );
}
