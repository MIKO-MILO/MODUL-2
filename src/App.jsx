import { useState, useEffect } from "react";
import "./App.css";

export default function Board() {
  const [xIsNext, setxIsNext] = useState(true);
  const [squares, setSquares] = useState(Array(9).fill(null));
  const [winnerData, setWinnerData] = useState(null);
  const [gameHistory, setGameHistory] = useState([]);
  const [currentGameMoves, setCurrentGameMoves] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [showInitialAnimation, setShowInitialAnimation] = useState(true);
  const [showWinAnimation, setShowWinAnimation] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);
  const [showClosingAnimation, setShowClosingAnimation] = useState(false);
  const [isDraw, setIsDraw] = useState(false);
  const [selectedGameIndex, setSelectedGameIndex] = useState(null);
  const [selectedStepIndex, setSelectedStepIndex] = useState(null);
  const [isViewingHistory, setIsViewingHistory] = useState(false);
  const [sortAscending, setSortAscending] = useState(false); 

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowInitialAnimation(false);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (showWinAnimation) {
      const overlayTimer = setTimeout(() => {
        setShowOverlay(true);
      }, 1200);
      return () => clearTimeout(overlayTimer);
    }
  }, [showWinAnimation]);

  const getCurrentGameState = () => {
    if (isViewingHistory && selectedGameIndex !== null) {
      const game = gameHistory[selectedGameIndex];
      if (selectedStepIndex !== null) {
        // Show game state up to selected step
        const movesToShow = game.moves.slice(0, selectedStepIndex + 1);
        const replaySquares = Array(9).fill(null);
        movesToShow.forEach(move => {
          replaySquares[move.position] = move.player;
        });
        return {
          squares: replaySquares,
          nextPlayer: selectedStepIndex < game.moves.length - 1 ? 
            (game.moves[selectedStepIndex + 1]?.player || 'X') : 
            (movesToShow.length % 2 === 0 ? 'X' : 'O'),
          isComplete: selectedStepIndex === game.moves.length - 1,
          winner: selectedStepIndex === game.moves.length - 1 ? game.winner : null
        };
      } else {
        const replaySquares = Array(9).fill(null);
        game.moves.forEach(move => {
          replaySquares[move.position] = move.player;
        });
        return {
          squares: replaySquares,
          nextPlayer: null,
          isComplete: true,
          winner: game.winner
        };
      }
    }
    return {
      squares,
      nextPlayer: xIsNext ? 'X' : 'O',
      isComplete: !!winnerData || isDraw,
      winner: winnerData?.player || (isDraw ? 'Draw' : null)
    };
  };

  const displayState = getCurrentGameState();
  const displayWinner = isViewingHistory ? 
    (selectedStepIndex === gameHistory[selectedGameIndex]?.moves.length - 1 ? 
      calculateWinner(displayState.squares) : null) : 
    winnerData;

  function handleClick(i) {
    if (isViewingHistory) return; // Disable clicks when viewing history
    if (squares[i] || winnerData || isDraw) return;
    
    const nextSquares = squares.slice();
    nextSquares[i] = xIsNext ? "X" : "O";
    setSquares(nextSquares);
    
    const newMove = {
      player: xIsNext ? "X" : "O",
      position: i,
      time: new Date().toLocaleTimeString()
    };
    setCurrentGameMoves(prev => [...prev, newMove]);
    
    setxIsNext(!xIsNext);
    const result = calculateWinner(nextSquares);
    
    if (result) {
      setWinnerData(result);
      setShowWinAnimation(true);
      const completeGame = {
        moves: [...currentGameMoves, newMove],
        winner: result.player,
        date: new Date().toLocaleString(),
        gameNumber: gameHistory.length + 1
      };
      setGameHistory(prev => [completeGame, ...prev]);
    } else if (nextSquares.every(square => square !== null)) {
      setIsDraw(true);
      setShowClosingAnimation(true);
      setTimeout(() => setShowOverlay(true), 1200);
      const completeGame = {
        moves: [...currentGameMoves, newMove],
        winner: "Draw",
        date: new Date().toLocaleString(),
        gameNumber: gameHistory.length + 1
      };
      setGameHistory(prev => [completeGame, ...prev]);
    }
  }

  function restartGame() {
    setSquares(Array(9).fill(null));
    setxIsNext(true);
    setWinnerData(null);
    setShowWinAnimation(false);
    setShowOverlay(false);
    setShowClosingAnimation(false);
    setIsDraw(false);
    setCurrentGameMoves([]);
    setShowInitialAnimation(true);
    setIsViewingHistory(false);
    setSelectedGameIndex(null);
    setSelectedStepIndex(null);
    setTimeout(() => setShowInitialAnimation(false), 1200);
  }

  function resetHistory() {
    setGameHistory([]);
    setSelectedGameIndex(null);
    setSelectedStepIndex(null);
    setIsViewingHistory(false);
    setSortAscending(false);
  }

  function toggleSort() {
    setSortAscending(!sortAscending);
  }

  // Get sorted game history
  const getSortedGameHistory = () => {
    if (sortAscending) {
      return [...gameHistory].reverse();
    }
    return gameHistory;
  };

  function viewGame(gameIndex) {
    setSelectedGameIndex(gameIndex);
    setSelectedStepIndex(null);
    setIsViewingHistory(true);
  }

  function viewStep(stepIndex) {
    setSelectedStepIndex(stepIndex);
  }

  function backToCurrentGame() {
    setIsViewingHistory(false);
    setSelectedGameIndex(null);
    setSelectedStepIndex(null);
  }

  const getPositionName = (index) => {
    const positions = [
      "Kiri Atas", "Tengah Atas", "Kanan Atas",
      "Kiri Tengah", "Tengah", "Kanan Tengah", 
      "Kiri Bawah", "Tengah Bawah", "Kanan Bawah"
    ];
    return positions[index];
  };

  return (
    <div className="game-container">
      <div className="game-board-wrapper">
        
        {/* Game Title */}
        <h1 className="game-title">Tic Tac Toe</h1>
        {isViewingHistory && (
          <div className="history-navigation">
            <button onClick={backToCurrentGame} className="back-button">
              ← Kembali ke Game Sekarang
            </button>
            <span className="viewing-info">
              Melihat Game #{gameHistory[selectedGameIndex]?.gameNumber}
              {selectedStepIndex !== null && ` - Langkah ${selectedStepIndex + 1}`}
            </span>
          </div>
        )}
        
        {/* Game Status */}
        <div className="game-status">
          {!displayState.isComplete && (
            <p className="turn-indicator">
              {isViewingHistory ? 'Giliran Berikutnya:' : 'Giliran:'} 
              <span className={`player ${displayState.nextPlayer === 'X' ? 'player-x' : 'player-o'}`}>
                {displayState.nextPlayer}
              </span>
            </p>
          )}
        </div>

        {/* Game Board Container */}
        <div className="board-container">
          <div className="game-board">
            {/* Grid Lines */}
            <div 
              className={`grid-line horizontal line-1 ${
                showInitialAnimation ? 'initial-animation' : 'show-animation'
              } ${showClosingAnimation ? 'closing-animation' : ''}`}
            />
            
            <div 
              className={`grid-line horizontal line-2 delay-200 ${
                showInitialAnimation ? 'initial-animation' : 'show-animation'
              } ${showClosingAnimation ? 'closing-animation' : ''}`}
            />
            
            <div 
              className={`grid-line vertical line-3 delay-300 ${
                showInitialAnimation ? 'initial-animation' : 'show-animation'
              } ${showClosingAnimation ? 'closing-animation' : ''}`}
            />
            
            <div 
              className={`grid-line vertical line-4 delay-500 ${
                showInitialAnimation ? 'initial-animation' : 'show-animation'
              } ${showClosingAnimation ? 'closing-animation' : ''}`}
            />

            {/* Winning Line Animation - PINDAH KE ATAS OVERLAY */}
            {displayWinner && showWinAnimation && !isViewingHistory && (
              <div
                className="winning-line draw-line"
                style={{
                  top: displayWinner.linePos.top,
                  left: displayWinner.linePos.left,
                  width: displayWinner.linePos.width,
                  transform: `rotate(${displayWinner.linePos.rotate}deg)`,
                  transformOrigin: 'left center',
                }}
              />
            )}

            {/* Game Squares */}
            <div className="squares-grid">
              {displayState.squares.map((square, i) => (
                <button
                  key={i}
                  className="square-button"
                  onClick={() => handleClick(i)}
                  disabled={!!square || !!winnerData || isDraw || isViewingHistory}
                >
                  <span 
                    className={`square-content ${
                      square === 'X' ? 'square-x bounce-in' : 
                      square === 'O' ? 'square-o bounce-in' : ''
                    }`}
                  >
                    {square}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Win/Draw Overlay*/}
        {showOverlay && !isViewingHistory && (
          <div className="game-overlay fade-in">
            <div className="overlay-content">
              {isDraw ? (
                <>
                  <div className="draw-symbols">
                    <span className="draw-x bounce">X</span>
                    <span className="draw-o bounce delay-200">O</span>
                  </div>
                  <h2 className="result-text">SERI!</h2>
                </>
              ) : (
                <>
                  <div className="winner-symbol winner-bounce">
                    <span className={winnerData?.player === 'X' ? 'winner-x' : 'winner-o'}>
                      {winnerData?.player}
                    </span>
                  </div>
                  <h2 className="result-text">MENANG!</h2>
                </>
              )}
              <button
                onClick={restartGame}
                className="restart-button"
              >
                Main Lagi
              </button>
            </div>
          </div>
        )}
      </div>

      {/* History*/}
      <div className="history-section">
        <div className="history-header">
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="history-toggle"
          >
            History {showHistory ? '▲' : '▼'}
          </button>
          <div className="history-controls">
            {gameHistory.length > 0 && (
              <>
                <button
                  onClick={toggleSort}
                  className="sort-button"
                  title={`Sort ${sortAscending ? 'Newest' : 'Oldest'} First`}
                >
                  {sortAscending ? '🔼 Oldest First' : '🔽 Newest First'}
                </button>
                <button
                  onClick={resetHistory}
                  className="reset-button"
                >
                  Reset
                </button>
              </>
            )}
          </div>
        </div>

        {showHistory && (
          <div className="history-container slide-down">
            {gameHistory.length === 0 ? (
              <p className="no-history">Belum ada riwayat permainan</p>
            ) : (
              <div className="history-list">
                {getSortedGameHistory().map((game, displayIndex) => {
                  // Get original index for navigation
                  const originalIndex = sortAscending ? 
                    gameHistory.length - 1 - displayIndex : 
                    displayIndex;
                  
                  return (
                    <div key={game.gameNumber} className="history-item">
                      <div className="game-header">
                        <h3 className="game-number">Game #{game.gameNumber}</h3>
                        <div className="game-result">
                          <span className={`winner-badge ${
                            game.winner === 'X' ? 'winner-x' : 
                            game.winner === 'O' ? 'winner-o' : 
                            'winner-draw'
                          }`}>
                            {game.winner === 'Draw' ? 'Seri' : `${game.winner} Menang`}
                          </span>
                          <div className="game-date">{game.date}</div>
                        </div>
                        <button 
                          onClick={() => viewGame(originalIndex)}
                          className="view-game-button"
                        >
                          Lihat Game
                        </button>
                      </div>
                      
                      {/* Step-by-step moves */}
                      <div className="moves-section">
                        <details className="moves-details">
                          <summary className="moves-summary">
                            Langkah-langkah ({game.moves.length} moves)
                          </summary>
                          <div className="moves-list">
                            {game.moves.map((move, moveIndex) => (
                              <div key={moveIndex} className="move-item">
                                <button
                                  onClick={() => {
                                    viewGame(originalIndex);
                                    viewStep(moveIndex);
                                  }}
                                  className="move-button"
                                >
                                  <span className="move-info">
                                    {moveIndex + 1}. <span className={`move-player ${move.player === 'X' ? 'player-x' : 'player-o'}`}>{move.player}</span> → {getPositionName(move.position)}
                                  </span>
                                  <span className="move-time">{move.time}</span>
                                </button>
                              </div>
                            ))}
                          </div>
                        </details>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Step Navigation for History Viewing */}
        {isViewingHistory && selectedGameIndex !== null && (
          <div className="step-navigation">
            <div className="step-controls">
              <button 
                onClick={() => setSelectedStepIndex(null)}
                className={`step-button ${selectedStepIndex === null ? 'active' : ''}`}
              >
                Hasil Akhir
              </button>
              {gameHistory[selectedGameIndex].moves.map((move, index) => (
                <button
                  key={index}
                  onClick={() => viewStep(index)}
                  className={`step-button ${selectedStepIndex === index ? 'active' : ''}`}
                >
                  Langkah {index + 1}
                </button>
              ))}
            </div>
            
            {/* Show Current Move - Opsi B */}
            <div className="current-move-display">
              {selectedStepIndex !== null ? (
                <p className="current-move-text">
                  📍 You are at move #{selectedStepIndex + 1}
                </p>
              ) : (
                <p className="current-move-text">
                  🏁 Viewing final result
                </p>
              )}
            </div>
            
            {/* Current step details */}
            {selectedStepIndex !== null && (
              <div className="current-step-info">
                <p className="step-description">
                  Langkah {selectedStepIndex + 1}: 
                  <span className={`step-player ${gameHistory[selectedGameIndex].moves[selectedStepIndex].player === 'X' ? 'player-x' : 'player-o'}`}>
                    {gameHistory[selectedGameIndex].moves[selectedStepIndex].player}
                  </span> 
                  di {getPositionName(gameHistory[selectedGameIndex].moves[selectedStepIndex].position)}
                  <span className="step-time">
                    pada {gameHistory[selectedGameIndex].moves[selectedStepIndex].time}
                  </span>
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6], // diagonals
  ];
  
  const linePosMap = {
    0: { top: "16.6%", left: "0%", width: "100%", rotate: 0 },
    1: { top: "50%", left: "0%", width: "100%", rotate: 0 },
    2: { top: "83.3%", left: "0%", width: "100%", rotate: 0 },
    3: { top: "0%", left: "16.6%", width: "100%", rotate: 90 },
    4: { top: "0%", left: "50%", width: "100%", rotate: 90 },
    5: { top: "0%", left: "83.3%", width: "100%", rotate: 90 },
    6: { top: "0%", left: "0%", width: "141%", rotate: 45 },
    7: { top: "0%", left: "0%", width: "141%", rotate: -45 },
  };
  
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { player: squares[a], linePos: linePosMap[i] };
    }
  }
  return null;
}