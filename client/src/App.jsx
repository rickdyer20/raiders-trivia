import { useState, useEffect, useCallback } from "react";
import JoinScreen from "./components/JoinScreen";
import QuizPanel from "./components/QuizPanel";
import Scoreboard from "./components/Scoreboard";
import AppLogo from "./components/AppLogo";
import AdminPanel from "./components/AdminPanel";
import LiveQuizPanel from "./components/LiveQuizPanel";
import { getCurrentLiveSession, getQuestions, getSports } from "./api";
import { connectSocket, disconnectSocket } from "./socket";
import "./App.css";

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("trivia_token"));
  const [player, setPlayer] = useState(() => {
    const p = localStorage.getItem("trivia_player");
    return p ? JSON.parse(p) : null;
  });
  const [questions, setQuestions] = useState([]);
  const [standings, setStandings] = useState([]);
  const [totalScore, setTotalScore] = useState(0);
  const [activeTab, setActiveTab] = useState("quiz");
  const [loadError, setLoadError] = useState("");
  const [sports, setSports] = useState([]);
  const [selectedSport, setSelectedSport] = useState(() => localStorage.getItem("trivia_selected_sport") || "all");
  const [quizProgressBySport, setQuizProgressBySport] = useState({});
  const [adminKey, setAdminKey] = useState(() => localStorage.getItem("trivia_admin_key") || "");
  const [liveState, setLiveState] = useState({
    session: null,
    questions: [],
    sponsors: [],
    participant: null,
    standings: [],
  });

  const handleJoined = useCallback((newToken, newPlayer) => {
    setToken(newToken);
    setPlayer(newPlayer);
    setTotalScore(newPlayer.totalScore);
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem("trivia_token");
    localStorage.removeItem("trivia_player");
    localStorage.removeItem("trivia_selected_sport");
    disconnectSocket();
    setToken(null);
    setPlayer(null);
    setQuestions([]);
    setStandings([]);
    setSports([]);
    setSelectedSport("all");
    setQuizProgressBySport({});
    setLiveState({ session: null, questions: [], sponsors: [], participant: null, standings: [] });
  }, []);

  const refreshLiveSession = useCallback(async () => {
    if (!token) {
      return;
    }

    try {
      const nextLiveState = await getCurrentLiveSession(token);
      setLiveState(nextLiveState);
      setLoadError("");
    } catch {
      setLoadError("Failed to load live game state. Is the server running?");
    }
  }, [token]);

  useEffect(() => {
    if (!token) return;

    getSports(token)
      .then(setSports)
      .catch(() => {
        setLoadError("Failed to load sports list. Is the server running?");
      });

    refreshLiveSession();
  }, [token, refreshLiveSession]);

  useEffect(() => {
    localStorage.setItem("trivia_selected_sport", selectedSport);
  }, [selectedSport]);

  useEffect(() => {
    if (adminKey) {
      localStorage.setItem("trivia_admin_key", adminKey);
      return;
    }
    localStorage.removeItem("trivia_admin_key");
  }, [adminKey]);

  useEffect(() => {
    if (selectedSport === "all") {
      return;
    }

    if (sports.length > 0 && !sports.some((item) => item.sport === selectedSport)) {
      setSelectedSport("all");
    }
  }, [selectedSport, sports]);

  useEffect(() => {
    if (!token) return;
    if (liveState.session) return;

    getQuestions(token, selectedSport)
      .then(setQuestions)
      .catch(() => {
        setLoadError("Failed to load questions. Is the server running?");
      });

  }, [token, selectedSport, liveState.session]);

  useEffect(() => {
    if (!token) return;

    const socket = connectSocket(token);

    socket.on("connect_error", (err) => {
      console.error("Socket error:", err.message);
    });

    socket.on("scoreboard:update", (data) => {
      setStandings(data);
    });

    socket.on("live:session:update", () => {
      refreshLiveSession();
    });

    socket.on("live:scoreboard:update", (data) => {
      setLiveState((prev) => ({ ...prev, standings: data }));
    });

    return () => {
      disconnectSocket();
    };
  }, [token, refreshLiveSession]);

  useEffect(() => {
    if (!token) return;

    // Fallback polling keeps players in sync if a socket event is missed.
    const intervalId = setInterval(() => {
      refreshLiveSession();
    }, 8000);

    return () => {
      clearInterval(intervalId);
    };
  }, [token, refreshLiveSession]);

  useEffect(() => {
    if (player) setTotalScore(player.totalScore);
  }, [player]);

  useEffect(() => {
    if (activeTab === "admin" || adminKey) {
      return;
    }
    if (liveState.session && selectedSport !== "all") {
      setSelectedSport("all");
    }
  }, [liveState.session, selectedSport, activeTab, adminKey]);

  const progressBucket = selectedSport || "all";
  const activeProgress =
    quizProgressBySport[progressBucket] || { currentIndex: 0, answered: {} };

  const handleProgressChange = useCallback(
    (nextProgress) => {
      setQuizProgressBySport((prev) => ({
        ...prev,
        [progressBucket]: nextProgress,
      }));
    },
    [progressBucket],
  );

  if (!token || !player) {
    return <JoinScreen onJoined={handleJoined} />;
  }

  const isLiveMode = !!liveState.session;
  const displayScore = liveState.participant?.score ?? totalScore;
  const activeStandings = isLiveMode ? liveState.standings : standings;

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <AppLogo compact />
        </div>
        <div className="header-center">
          <nav className="tab-nav">
            <button
              className={activeTab === "quiz" ? "tab active" : "tab"}
              onClick={() => setActiveTab("quiz")}
            >
              Quiz
            </button>
            <button
              className={activeTab === "scoreboard" ? "tab active" : "tab"}
              onClick={() => setActiveTab("scoreboard")}
            >
              Scoreboard
            </button>
            <button
              className={activeTab === "admin" ? "tab active" : "tab"}
              onClick={() => setActiveTab("admin")}
            >
              Admin
            </button>
          </nav>
          {isLiveMode ? (
            <div className="live-session-badge">
              <span>{liveState.session.sport}</span>
              <span>{liveState.session.questionCount} questions</span>
              <span>{liveState.session.timeLimitSeconds}s</span>
              <span>{liveState.session.status}</span>
            </div>
          ) : (
            <div className="sport-filter">
              <label htmlFor="sportFilter">Sport</label>
              <select
                id="sportFilter"
                value={selectedSport}
                onChange={(e) => setSelectedSport(e.target.value)}
              >
                <option value="all">All Sports</option>
                {sports.map((item) => (
                  <option key={item.sport} value={item.sport}>
                    {item.sport} ({item.count})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
        <div className="header-right">
          <span className="player-info">
            {player.displayName} · <strong>{displayScore} pts</strong>
          </span>
          <button className="btn-logout" onClick={handleLogout}>
            Leave
          </button>
        </div>
      </header>

      <main className="app-main">
        {loadError && <p className="error">{loadError}</p>}
        {activeTab === "admin" ? (
          <AdminPanel adminKey={adminKey} onAdminKeyChange={setAdminKey} />
        ) : activeTab === "quiz" ? (
          isLiveMode ? (
            <LiveQuizPanel
              token={token}
              session={liveState.session}
              questions={liveState.questions}
              sponsors={liveState.sponsors}
              participant={liveState.participant}
              onSessionRefresh={refreshLiveSession}
            />
          ) : (
          <QuizPanel
            token={token}
            questions={questions}
            player={player}
            onScoreUpdate={setTotalScore}
            progress={activeProgress}
            progressKey={progressBucket}
            onProgressChange={handleProgressChange}
          />
          )
        ) : (
          <Scoreboard
            standings={activeStandings}
            currentPlayerId={player.id}
            isLive={isLiveMode}
            totalQuestions={liveState.session?.questionCount || 0}
          />
        )}
      </main>
    </div>
  );
}
