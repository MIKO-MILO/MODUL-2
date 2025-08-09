import { useState, useEffect } from "react";

// CSS Animations Component
const TicTacToeStyles = () => (
  <style jsx>{`
    @keyframes draw-line {
      0% { width: 0; }
      100% { width: 100%; }
    }
    
    @keyframes bounce-in {
      0% { transform: scale(0); }
      50% { transform: scale(1.2); }
      100% { transform: scale(1); }
    }
    
    @keyframes winner-bounce {
      0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
      40% { transform: translateY(-20px); }
      60% { transform: translateY(-10px); }
    }
    
    @keyframes fade-in {
      0% { opacity: 0; }
      100% { opacity: 1; }
    }
    
    @keyframes slide-down {
      0% { 
        opacity: 0;
        transform: translateY(-10px);
      }
      100% { 
        opacity: 1;
        transform: translateY(0);
      }
    }
    
    .animate-draw-line {
      animation: draw-line 1s ease-out forwards;
    }
    
    .animate-bounce-in {
      animation: bounce-in 0.4s ease-out;
    }
    
    .animate-winner-bounce {
      animation: winner-bounce 1s ease-in-out;
    }
    
    .animate-fade-in {
      animation: fade-in 0.5s ease-out;
    }
    
    .animate-slide-down {
      animation: slide-down 0.3s ease-out;
    }
    
    .delay-200 { 
      animation-delay: 0.2s; 
    }
    
    .delay-300 { 
      animation-delay: 0.3s; 
    }
    
    .delay-500 { 
      animation-delay: 0.5s; 
    }
  `}</style>
);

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

  // Initial animation effect
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowInitialAnimation(false);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  // Win animation sequence
  useEffect(() => {
    if (showWinAnimation) {
      const overlayTimer = setTimeout(() => {
        setShowOverlay(true);
      }, 1200); // Show overlay after line animation completes
      return () => clearTimeout(overlayTimer);
    }
  }, [showWinAnimation]);

  function handleClick(i) {
    if (squares[i] || winnerData || isDraw) return;
    
    const nextSquares = squares.slice();
    nextSquares[i] = xIsNext ? "X" : "O";
    setSquares(nextSquares);
    
    // Add move to current game history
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
      // Add complete game to history
      const completeGame = {
        moves: [...currentGameMoves, newMove],
        winner: result.player,
        date: new Date().toLocaleString(),
        gameNumber: gameHistory.length + 1
      };
      setGameHistory(prev => [completeGame, ...prev]);
    } else if (nextSquares.every(square => square !== null)) {
      // Draw condition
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
    setTimeout(() => setShowInitialAnimation(false), 1200);
  }

  function resetHistory() {
    setGameHistory([]);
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
    <>
      <TicTacToeStyles />
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex flex-col items-center justify-center p-4">
        {/* Main Game Container */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 border-2 border-blue-100 relative overflow-hidden">
          
          {/* Game Title */}
          <h1 className="text-3xl font-bold text-center mb-6 text-blue-800">Tic Tac Toe</h1>
          
          {/* Game Status */}
          <div className="text-center mb-4">
            {!winnerData && !isDraw && (
              <p className="text-lg text-gray-700">
                Giliran: <span className={`font-bold ${xIsNext ? 'text-blue-600' : 'text-gray-800'}`}>
                  {xIsNext ? 'X' : 'O'}
                </span>
              </p>
            )}
          </div>

          {/* Game Board Container */}
          <div className="relative">
            <div className="w-80 h-80 mx-auto relative bg-white">
              {/* Grid Lines */}
              {/* Horizontal lines */}
              <div 
                className={`absolute left-0 w-full h-1 bg-blue-400 transition-all duration-600 ${
                  showInitialAnimation ? 'opacity-0 scale-x-0' : 'opacity-100 scale-x-100'
                } ${showClosingAnimation ? 'opacity-0 scale-x-0' : ''}`}
                style={{ 
                  top: showInitialAnimation || showClosingAnimation ? '50%' : '33.333%',
                  transformOrigin: 'center'
                }}
              />
              
              <div 
                className={`absolute left-0 w-full h-1 bg-blue-400 transition-all duration-600 delay-200 ${
                  showInitialAnimation ? 'opacity-0 scale-x-0' : 'opacity-100 scale-x-100'
                } ${showClosingAnimation ? 'opacity-0 scale-x-0' : ''}`}
                style={{ 
                  top: showInitialAnimation || showClosingAnimation ? '50%' : '66.666%',
                  transformOrigin: 'center'
                }}
              />
              
              {/* Vertical lines */}
              <div 
                className={`absolute top-0 w-1 h-full bg-blue-400 transition-all duration-600 delay-300 ${
                  showInitialAnimation ? 'opacity-0 scale-y-0' : 'opacity-100 scale-y-100'
                } ${showClosingAnimation ? 'opacity-0 scale-y-0' : ''}`}
                style={{ 
                  left: showInitialAnimation || showClosingAnimation ? '50%' : '33.333%',
                  transformOrigin: 'center'
                }}
              />
              
              <div 
                className={`absolute top-0 w-1 h-full bg-blue-400 transition-all duration-600 delay-500 ${
                  showInitialAnimation ? 'opacity-0 scale-y-0' : 'opacity-100 scale-y-100'
                } ${showClosingAnimation ? 'opacity-0 scale-y-0' : ''}`}
                style={{ 
                  left: showInitialAnimation || showClosingAnimation ? '50%' : '66.666%',
                  transformOrigin: 'center'
                }}
              />

              {/* Game Squares - Fixed positioned grid */}
              <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 gap-0">
                {squares.map((square, i) => (
                  <button
                    key={i}
                    className="flex items-center justify-center bg-transparent hover:bg-blue-50/30 transition-all duration-200 text-5xl font-bold border-0 outline-none cursor-pointer"
                    onClick={() => handleClick(i)}
                    disabled={!!square || !!winnerData || isDraw}
                  >
                    <span 
                      className={`${
                        square === 'X' ? 'text-blue-600 animate-bounce-in' : 
                        square === 'O' ? 'text-gray-800 animate-bounce-in' : ''
                      }`}
                    >
                      {square}
                    </span>
                  </button>
                ))}
              </div>

              {/* Winning Line Animation - dengan z-index yang lebih tinggi */}
              {winnerData && showWinAnimation && (
                <div
                  className="absolute bg-red-500 h-1 animate-draw-line"
                  style={{
                    top: winnerData.linePos.top,
                    left: winnerData.linePos.left,
                    width: winnerData.linePos.width,
                    transform: `rotate(${winnerData.linePos.rotate}deg)`,
                    transformOrigin: 'left center',
                    zIndex: 50,
                  }}
                />
              )}
            </div>
          </div>

          {/* Win/Draw Overlay - dengan z-index yang lebih rendah dari garis */}
          {showOverlay && (
            <div className="absolute inset-0 bg-white/95 flex flex-col items-center justify-center rounded-2xl animate-fade-in" style={{ zIndex: 40 }}>
              <div className="text-center">
                {isDraw ? (
                  <>
                    <div className="flex items-center justify-center gap-4 mb-4">
                      <span className="text-6xl text-blue-600 font-bold animate-bounce">X</span>
                      <span className="text-6xl text-gray-800 font-bold animate-bounce delay-200">O</span>
                    </div>
                    <h2 className="text-3xl font-bold text-gray-700 mb-6">SERI!</h2>
                  </>
                ) : (
                  <>
                    <div className="text-8xl font-bold mb-4 animate-winner-bounce">
                      <span className={winnerData.player === 'X' ? 'text-blue-600' : 'text-gray-800'}>
                        {winnerData.player}
                      </span>
                    </div>
                    <h2 className="text-3xl font-bold text-gray-700 mb-6">MENANG!</h2>
                  </>
                )}
                <button
                  onClick={restartGame}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors duration-200 shadow-lg"
                >
                  Main Lagi
                </button>
              </div>
            </div>
          )}
        </div>

        {/* History Section */}
        <div className="mt-8 w-full max-w-2xl">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="text-blue-600 hover:text-blue-800 font-semibold transition-colors duration-200"
            >
              History {showHistory ? '▲' : '▼'}
            </button>
            {gameHistory.length > 0 && (
              <button
                onClick={resetHistory}
                className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors duration-200 text-sm"
              >
                Reset
              </button>
            )}
          </div>

          {showHistory && (
            <div className="bg-white rounded-lg shadow-lg border-2 border-blue-100 p-4 max-h-80 overflow-y-auto animate-slide-down">
              {gameHistory.length === 0 ? (
                <p className="text-gray-500 text-center">Belum ada riwayat permainan</p>
              ) : (
                <div className="space-y-4">
                  {gameHistory.map((game, gameIndex) => (
                    <div key={gameIndex} className="border-b border-gray-200 pb-4 last:border-b-0">
                      <div className="flex justify-between items-center mb-2">
                        <h3 className="font-bold text-gray-800">Game #{game.gameNumber}</h3>
                        <div className="text-right">
                          <span className={`font-semibold ${
                            game.winner === 'X' ? 'text-blue-600' : 
                            game.winner === 'O' ? 'text-gray-800' : 
                            'text-gray-600'
                          }`}>
                            {game.winner === 'Draw' ? 'Seri' : `${game.winner} Menang`}
                          </span>
                          <div className="text-sm text-gray-500">{game.date}</div>
                        </div>
                      </div>
                      <div className="text-sm text-gray-600">
                        <p className="font-medium mb-1">Langkah-langkah:</p>
                        <div className="grid grid-cols-1 gap-1">
                          {game.moves.map((move, moveIndex) => (
                            <div key={moveIndex} className="flex justify-between">
                              <span>
                                {moveIndex + 1}. <span className={move.player === 'X' ? 'text-blue-600 font-bold' : 'text-gray-800 font-bold'}>{move.player}</span> → {getPositionName(move.position)}
                              </span>
                              <span className="text-gray-400 text-xs">{move.time}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

// Cek pemenang + posisi garis
function calculateWinner(squares) {
  const lines = [
    [0, 1, 2], // row 1
    [3, 4, 5], // row 2
    [6, 7, 8], // row 3
    [0, 3, 6], // col 1
    [1, 4, 7], // col 2
    [2, 5, 8], // col 3
    [0, 4, 8], // diagonal
    [2, 4, 6], // diagonal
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