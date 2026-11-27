import { useEffect, useState, useRef } from "react";

import {
  BrainCircuit,
  RotateCcw,
  Footprints,
  Timer,
  Network,
  Route,
  Trophy,
  Skull,
  Play,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

import PhaserGame from "./components/PhaserGame";
import { EventBus } from "./game/EventBus";

import "./App.css";

const INITIAL_STATS = {
  nodesExplored: 0,
  pathLength: 0,
  executionTime: 0,
};

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="stat">
      <div className="stat-label">
        <Icon size={14} />
        <span>{label}</span>
      </div>

      <strong>{value}</strong>
    </div>
  );
}

export default function App() {
  const [status, setStatus] = useState("ready");
  const [moves, setMoves] = useState(0);
  const [gameReady, setGameReady] = useState(false);

  const [aiStats, setAiStats] = useState(INITIAL_STATS);

  const [showVisualization, setShowVisualization] = useState(true);

  const actionButtonRef = useRef(null);

  useEffect(() => {
    if (gameReady && status !== "playing") {
      actionButtonRef.current?.focus();
    }
  }, [status, gameReady]);

  useEffect(() => {
    const onReady = () => setGameReady(true);

    EventBus.on("game-ready", onReady);
    EventBus.on("game-status", setStatus);
    EventBus.on("moves-updated", setMoves);
    EventBus.on("ai-stats-updated", setAiStats);

    return () => {
      EventBus.off("game-ready", onReady);
      EventBus.off("game-status", setStatus);
      EventBus.off("moves-updated", setMoves);
      EventBus.off("ai-stats-updated", setAiStats);
    };
  }, []);

  useEffect(() => {
    const applyVisualization = () => {
      EventBus.emit(
        "toggle-visualization",
        showVisualization
      );
    };

    applyVisualization();

    EventBus.on("game-ready", applyVisualization);

    return () => {
      EventBus.off("game-ready", applyVisualization);
    };
  }, [showVisualization]);

  const startGame = () => {
    EventBus.emit("start-game");
  };

  const restartGame = () => {
    EventBus.emit("restart-game");
  };

  const movePlayer = (direction) => {
    EventBus.emit("move-player", direction);
  };

  const isReady = status === "ready";
  const isWon = status === "won";
  const isLost = status === "lost";

  return (
    <div className="app">
      {/* Header */}

      <header className="game-header">
        <div className="brand">
          <div className="brand-icon">
            <BrainCircuit size={25} />
          </div>

          <div>
            <h1>
              AI<span>GAME</span>
            </h1>
          </div>
        </div>

        <div className="header-actions">
          <div className="level-badge">
            <span className="status-dot" />
            LEVEL 01
          </div>

          <button
            className="icon-button"
            title="Restart game"
            aria-label="Restart game"
            onClick={restartGame}
            disabled={!gameReady}
          >
            <RotateCcw size={19} />
          </button>
        </div>
      </header>

      {/* Compact statistics */}

      <section className="stats-bar">
        <Stat
          icon={Footprints}
          label="MOVES"
          value={String(moves).padStart(2, "0")}
        />

        <Stat
          icon={Network}
          label="NODES EXPLORED"
          value={aiStats.nodesExplored}
        />

        <Stat
          icon={Route}
          label="PATH LENGTH"
          value={aiStats.pathLength}
        />

        <Stat
          icon={Timer}
          label="SEARCH TIME"
          value={`${aiStats.executionTime.toFixed(3)} ms`}
        />
      </section>

      {/* Centered game area */}

      <main className="game-main">
        <div className="game-arena">
          <PhaserGame />

          {status !== "playing" && (
            <div className="game-overlay">
              <div className="result-card">
                <div
                  className={`result-icon ${
                    isWon ? "success" : isLost ? "danger" : ""
                  }`}
                >
                  {isReady && <Play size={32} />}
                  {isWon && <Trophy size={32} />}
                  {isLost && <Skull size={32} />}
                </div>

                <span className="result-eyebrow">
                  {isReady
                    ? "LEVEL 01"
                    : isWon
                    ? "MISSION COMPLETE"
                    : "MISSION FAILED"}
                </span>

                <h2>
                  {isReady
                    ? "Ready to escape?"
                    : isWon
                    ? "You escaped!"
                    : "You got caught!"}
                </h2>

                <p>
                  {isReady
                    ? "Reach the exit before the enemy catches you."
                    : isWon
                    ? `Maze completed in ${moves} moves.`
                    : "Try a different route and escape the enemy."}
                </p>

                <button
                  ref={actionButtonRef}
                  className="primary-button"
                  onClick={isReady ? startGame : restartGame}
                  disabled={!gameReady}
                >
                  {isReady ? (
                    <Play size={17} />
                  ) : (
                    <RotateCcw size={17} />
                  )}

                  {isReady
                    ? gameReady
                      ? "Start game"
                      : "Loading..."
                    : "Play again"}
                </button>

                {isReady && (
                  <span className="result-hint">
                    WASD or arrow keys to move
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="legend">
          <span>
            <i className="legend-dot player-dot" />
            Player
          </span>

          <span>
            <i className="legend-dot enemy-dot" />
            Enemy
          </span>

          <span>
            <i className="legend-dot exit-dot" />
            Exit
          </span>
        </div>

        {/* Mobile controls */}

        <div className="mobile-controls">
          {[
            ["left", ArrowLeft],
            ["up", ArrowUp],
            ["down", ArrowDown],
            ["right", ArrowRight],
          ].map(([direction, Icon]) => (
            <button
              key={direction}
              aria-label={`Move ${direction}`}
              disabled={status !== "playing"}
              onClick={() => movePlayer(direction)}
            >
              <Icon size={22} />
            </button>
          ))}
        </div>
      </main>

      {/* Footer */}

      <footer className="game-footer">
        <div className="keyboard-controls">
          <kbd>W</kbd>
          <kbd>A</kbd>
          <kbd>S</kbd>
          <kbd>D</kbd>
          <span>or arrow keys</span>
        </div>

        <span className="engine-label">
          <BrainCircuit size={15} />
          Powered by BFS
        </span>

        <button
          className={`visualization-button ${
            showVisualization ? "active" : ""
          }`}
          aria-pressed={showVisualization}
          onClick={() =>
            setShowVisualization((value) => !value)
          }
        >
          {showVisualization ? (
            <Eye size={17} />
          ) : (
            <EyeOff size={17} />
          )}

          <span>AI search</span>
        </button>
      </footer>
    </div>
  );
}