export default function Scoreboard({ standings, currentPlayerId, isLive = false, totalQuestions = 0 }) {
  if (!standings || standings.length === 0) {
    return <div className="scoreboard"><p>No scores yet. Be the first!</p></div>;
  }

  return (
    <div className="scoreboard">
      <h2>🏅 Live Standings</h2>
      <table className="scoreboard-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Player</th>
            <th>{isLive ? 'Pts' : 'Score'}</th>
            <th>✓</th>
            <th>✗</th>
            {isLive && <th>Progress</th>}
            {isLive && <th>Finish Time</th>}
          </tr>
        </thead>
        <tbody>
          {standings.map((p) => (
            <tr
              key={p.id}
              className={p.id === currentPlayerId ? 'current-player' : ''}
            >
              <td className="rank">
                {p.rank === 1 ? '🥇' : p.rank === 2 ? '🥈' : p.rank === 3 ? '🥉' : p.rank}
              </td>
              <td className="player-name">
                {p.displayName}
                {p.id === currentPlayerId && <span className="you-badge">YOU</span>}
              </td>
              <td className="score">{isLive ? p.score : p.totalScore}</td>
              <td className="correct">{p.correctCount}</td>
              <td className="wrong">{p.wrongCount}</td>
              {isLive && <td>{p.answeredCount}/{totalQuestions}</td>}
              {isLive && <td>{p.totalTimeDisplay || 'In progress'}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
