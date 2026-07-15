import { useEffect, useState } from 'react';
import { submitAnswer } from '../api';
import { getSocket } from '../socket';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];
const OPTION_KEYS = ['optionA', 'optionB', 'optionC', 'optionD'];

export default function QuizPanel({ token, questions, player, onScoreUpdate, progress, progressKey, onProgressChange }) {
  const [currentIndex, setCurrentIndex] = useState(progress?.currentIndex || 0);
  const [answered, setAnswered] = useState(progress?.answered || {}); // { questionId: { selectedOption, isCorrect, correctOption } }
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setCurrentIndex(progress?.currentIndex || 0);
    setAnswered(progress?.answered || {});
    setFeedback(null);
  }, [progressKey]);

  useEffect(() => {
    onProgressChange({ currentIndex, answered });
  }, [currentIndex, answered, onProgressChange]);

  useEffect(() => {
    const validIds = new Set(questions.map((q) => q.id));

    setAnswered((prev) => {
      const cleaned = Object.fromEntries(
        Object.entries(prev).filter(([questionId]) => validIds.has(Number(questionId))),
      );
      return cleaned;
    });

    setCurrentIndex((index) => {
      if (questions.length === 0) return 0;
      return Math.min(index, questions.length - 1);
    });
  }, [questions]);

  const question = questions[currentIndex];
  const alreadyAnswered = question ? answered[question.id] : null;

  async function handleAnswer(option) {
    if (alreadyAnswered || loading) return;
    setLoading(true);
    try {
      const result = await submitAnswer(token, question.id, option);
      const record = {
        selectedOption: option,
        isCorrect: result.isCorrect,
        correctOption: result.correctOption,
        scoreChange: result.scoreChange,
        totalScore: result.totalScore,
      };
      setAnswered((prev) => ({ ...prev, [question.id]: record }));
      setFeedback(record);
      onScoreUpdate(result.totalScore);
      // Notify server to push scoreboard update
      const socket = getSocket();
      if (socket) socket.emit('answer:submitted');
    } catch (err) {
      if (err.message === 'Already answered this question') {
        setAnswered((prev) => ({ ...prev, [question.id]: { alreadyDone: true } }));
      }
    } finally {
      setLoading(false);
    }
  }

  function next() {
    setFeedback(null);
    setCurrentIndex((i) => Math.min(i + 1, questions.length - 1));
  }

  function prev() {
    setFeedback(null);
    setCurrentIndex((i) => Math.max(i - 1, 0));
  }

  if (!question) return <p>No questions available for this sport.</p>;

  const answeredCount = Object.keys(answered).length;
  const correctCount = Object.values(answered).filter((a) => a.isCorrect).length;

  return (
    <div className="quiz-panel">
      <div className="quiz-progress">
        <span>
          Question {currentIndex + 1} of {questions.length}
        </span>
        <span className="category-badge">{question.category}</span>
        <span>{answeredCount} answered · {correctCount} correct</span>
      </div>

      <div className="question-card">
        <p className="question-text">{question.text}</p>
        <div className="options-grid">
          {OPTION_LABELS.map((label, i) => {
            const key = OPTION_KEYS[i];
            const isSelected = alreadyAnswered?.selectedOption === label;
            const isCorrect = alreadyAnswered?.correctOption === label;
            let cls = 'option-btn';
            if (alreadyAnswered) {
              if (isCorrect) cls += ' correct';
              else if (isSelected && !alreadyAnswered.isCorrect) cls += ' wrong';
              else cls += ' disabled';
            }
            return (
              <button
                key={label}
                className={cls}
                onClick={() => handleAnswer(label)}
                disabled={!!alreadyAnswered || loading}
              >
                <span className="option-label">{label}</span>
                {question[key]}
              </button>
            );
          })}
        </div>

        {feedback && !feedback.alreadyDone && (
          <div className={`feedback ${feedback.isCorrect ? 'feedback-correct' : 'feedback-wrong'}`}>
            {feedback.isCorrect
              ? `✓ Correct! +${feedback.scoreChange} pts`
              : `✗ Wrong. The answer was ${feedback.correctOption}.`}
            <span className="total-score">Total: {feedback.totalScore} pts</span>
          </div>
        )}
        {alreadyAnswered?.alreadyDone && (
          <div className="feedback feedback-info">You already answered this question.</div>
        )}
      </div>

      <div className="quiz-nav">
        <button className="btn-secondary" onClick={prev} disabled={currentIndex === 0}>
          ← Previous
        </button>
        <button
          className="btn-secondary"
          onClick={next}
          disabled={currentIndex === questions.length - 1}
        >
          Next →
        </button>
      </div>
    </div>
  );
}
