import { useState, useEffect } from 'react';
import './tailwind.css';
import { FaSun, FaMoon } from 'react-icons/fa';

function App() {
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme ? savedTheme : 'dark';
  });

  const [board, SetBoard] = useState(Array(9).fill(null));
  const [XTurn, SetXTurn] = useState(true);
  const [gameMode, setGameMode] = useState('player');
  const [startsAsX, setStartsAsX] = useState(true);

  const WinCombinations = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
  ];

  useEffect(() => {
    localStorage.setItem('theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'dark' ? 'light' : 'dark'));
  };

  function isWinner(squares) {
    for (let combination of WinCombinations) {
      const [a, b, c] = combination;
      if (
        squares[a] &&
        squares[a] === squares[b] &&
        squares[a] === squares[c]
      ) { return squares[a] }
    }
    return null;
  }

  const boardToApiFormat = (currentBoard) => {
    return currentBoard.map(square => {
      if (square === 'X') return 1;
      if (square === 'O') return -1;
      return 0;
    });
  };

  const handleMove = (i, player) => {
    const UpdateBoard = [...board];
    UpdateBoard[i] = player;
    SetBoard(UpdateBoard);
    SetXTurn(!XTurn);
  };

  useEffect(() => {
    const isAITurn = gameMode === 'ai' && ((startsAsX && !XTurn) || (!startsAsX && XTurn));

    if (isAITurn && !isWinner(board) && board.some(square => square === null)) {
      const fetchAIMove = async () => {
        try {
          const apiBoard = boardToApiFormat(board);
          const response = await fetch('http://localhost:5001/api/predict_move', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ board: apiBoard }),
          });
          const data = await response.json();

          if (data.move !== -1) {
            setTimeout(() => {
              handleMove(data.move, startsAsX ? 'O' : 'X');
            }, 500);
          }
        } catch (error) {
          console.error('Error fetching AI move:', error);
        }
      };
      fetchAIMove();
    }
  }, [XTurn, board, gameMode, startsAsX]);

  function BoardClick(i) {
    const isAITurn = gameMode === 'ai' && ((startsAsX && !XTurn) || (!startsAsX && XTurn));

    if (board[i] || isWinner(board) || isAITurn) return;

    handleMove(i, XTurn ? 'X' : 'O');
  }

  function GetStatus() {
    const win = isWinner(board);
    if (win) return `Winner: ${win}`;

    if (board.every((squares) => squares !== null)) {
      return "Draw Game!!!";
    }

    if (gameMode === 'player') {
      return `Next Turn: ${XTurn ? 'X' : 'O'}`;
    } else {
      const isAITurn = (startsAsX && !XTurn) || (!startsAsX && XTurn);
      return isAITurn ? 'AI is thinking...' : `Your Turn: ${XTurn ? 'X' : 'O'}`;
    }
  }

  function ResetGame() {
    SetBoard(Array(9).fill(null));
    SetXTurn(true);
    setStartsAsX(Math.random() < 0.5);
  }

  const handleModeChange = (mode) => {
    setGameMode(mode);
    ResetGame();
  };

  return (
    <div
      className={`min-h-screen flex items-center justify-center relative transition-colors duration-300 ${
        theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-gray-100 text-gray-900'
      }`}
    >
      <div className="absolute top-4 right-4">
        <button
          className={`
            p-3 rounded-full text-2xl transition-transform duration-500 ease-in-out
            ${theme === 'dark' ? 'bg-gray-600 hover:bg-gray-500 text-white rotate-180' : 'bg-gray-300 hover:bg-gray-400 text-gray-800 rotate-0'}
          `}
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Theme`}
        >
          {theme === 'dark' ? <FaMoon className="rotate-[-180deg]" /> : <FaSun />}
        </button>
      </div>

      <div className="flex flex-col md:flex-row items-center justify-center gap-0 md:gap-8 mx-5 p-4 md:p-8">
        <div className="w-full md:w-auto text-center md:text-left mb-8 md:mb-0">
          <h1
            className={`text-4xl md:text-5xl font-bold mb-4 ${
              theme === 'dark' ? 'text-white' : 'text-gray-800'
            }`}
          >
            AL<span className='text-red-500'>X</span><span className='text-blue-600'>O</span>D
          </h1>
          <p className={`text-lg mb-6 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            A modern Tic Tac Toe game with AI integration.
          </p>
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <button
              className={`w-full md:w-auto py-2 px-4 rounded-lg font-bold transition-colors duration-300
                ${gameMode === 'player'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-300 hover:bg-gray-400 text-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-white'
                }
              `}
              onClick={() => handleModeChange('player')}
            >
              Player vs Player
            </button>
            <button
              className={`w-full md:w-auto py-2 px-4 rounded-lg font-bold transition-colors duration-300
                ${gameMode === 'ai'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-300 hover:bg-gray-400 text-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-white'
                }
              `}
              onClick={() => handleModeChange('ai')}
            >
              Player vs AI
            </button>
          </div>
        </div>

        <div className="w-full max-w-[400px] rounded-lg p-6">
          <div
            className={`text-center mb-5 ${
              isWinner(board)
                ? 'text-2xl font-bold text-green-400'
                : theme === 'dark'
                  ? 'text-2xl text-white'
                  : 'text-2xl text-gray-800'
            }`}
          >
            {GetStatus()}
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-xl overflow-hidden mb-6">
            {board.map((squares, i) => (
              <button
                key={i}
                onClick={() => BoardClick(i)}
                className={`h-28 w-28 rounded-md text-6xl font-light transition-colors duration-200
                  ${
                    theme === 'dark'
                      ? 'bg-gray-800 hover:bg-gray-700'
                      : 'bg-gray-300 hover:bg-gray-200'
                  }
                  ${
                    squares === 'X'
                      ? theme === 'dark'
                        ? 'text-teal-400'
                        : 'text-blue-600'
                      : theme === 'dark'
                        ? 'text-red-400'
                        : 'text-red-500'
                  }
                `}
              >
                {squares}
              </button>
            ))}
          </div>

          <button className='w-full bg-blue-500 hover:bg-blue-600 text-white font-bold
          py-2 px-4 rounded-lg transition-colors duration-300' onClick={ResetGame}>
            New Game
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;