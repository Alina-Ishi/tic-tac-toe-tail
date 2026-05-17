import React, { useState } from 'react';

// Типы и интерфейсы
type SquareValue = 'X' | 'O' | null;
type HistoryType = SquareValue[][];

interface WinnerInfo {
  winner: 'X' | 'O' | null;
  line: number[];
}

interface Translations {
  title: string;
  status: (winner: 'X' | 'O' | null, xIsNext: boolean) => string;
  next: string;
  prev: string;
  reset: string;
  historyTitle: string;
  move: (move: number) => string;
  youAreHere: string;
  langRu: string;
  langEn: string;
}

type Language = 'ru' | 'en';

const TicTacToe: React.FC = () => {
  const [history, setHistory] = useState<HistoryType>([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState<number>(0);
  const [language, setLanguage] = useState<Language>('ru');
  
  const currentSquares: SquareValue[] = history[currentMove];
  const xIsNext: boolean = currentMove % 2 === 0;

  // Переводы
  const translations: Record<Language, Translations> = {
    ru: {
      title: 'Крестики-нолики',
      status: (winner, xIsNext) => {
        if (winner) return `Победитель: ${winner === 'X' ? 'Крестики' : 'Нолики'}`;
        return `Следующий ход: ${xIsNext ? 'Крестики (красные)' : 'Нолики (зелёные)'}`;
      },
      next: 'Следующий шаг →',
      prev: '← Предыдущий шаг',
      reset: 'Новая игра',
      historyTitle: 'История ходов',
      move: (move) => move === 0 ? 'Начало игры' : `Ход №${move} (${move % 2 === 0 ? 'Нолики' : 'Крестики'})`,
      youAreHere: '(текущий)',
      langRu: 'Русский',
      langEn: 'English'
    },
    en: {
      title: 'Tic Tac Toe',
      status: (winner, xIsNext) => {
        if (winner) return `Winner: ${winner === 'X' ? 'Crosses' : 'Circles'}`;
        return `Next player: ${xIsNext ? 'Crosses (red)' : 'Circles (green)'}`;
      },
      next: 'Next step →',
      prev: '← Previous step',
      reset: 'New game',
      historyTitle: 'Move history',
      move: (move) => move === 0 ? 'Game start' : `Move #${move} (${move % 2 === 0 ? 'Circles' : 'Crosses'})`,
      youAreHere: '(current)',
      langRu: 'Russian',
      langEn: 'English'
    }
  };

  const t = translations[language];

  // Функция определения победителя и выигрышной комбинации
  const calculateWinner = (squares: SquareValue[]): WinnerInfo => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
      [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
      [0, 4, 8], [2, 4, 6]             // diagonals
    ];
    
    for (const [a, b, c] of lines) {
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return { winner: squares[a] as 'X' | 'O', line: [a, b, c] };
      }
    }
    return { winner: null, line: [] };
  };

  const { winner, line: winningLine } = calculateWinner(currentSquares);
  const isDraw: boolean = !winner && currentSquares.every(square => square !== null);

  // Обработчик клика по клетке
  const handlePlay = (index: number): void => {
    if (winner || currentSquares[index]) return;

    const nextSquares = currentSquares.slice();
    nextSquares[index] = xIsNext ? 'X' : 'O';
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  };

  // Переход к определённому ходу
  const jumpTo = (move: number): void => {
    setCurrentMove(move);
  };

  // Сброс игры
  const resetGame = (): void => {
    setHistory([Array(9).fill(null)]);
    setCurrentMove(0);
  };

  // Статус игры
  let status: string;
  if (winner) {
    status = t.status(winner, xIsNext);
  } else if (isDraw) {
    status = language === 'ru' ? 'Ничья!' : 'Draw!';
  } else {
    status = t.status(null, xIsNext);
  }

  // Компонент клетки
  const Square: React.FC<{ value: SquareValue; index: number; isWinning: boolean }> = ({ 
    value, 
    index, 
    isWinning 
  }) => {
    let colorClass: string = '';
    if (value === 'X') colorClass = 'text-red-600';
    if (value === 'O') colorClass = 'text-green-600';
    
    return (
      <button
        className={`
          w-24 h-24 text-5xl font-bold border-4 border-indigo-300 
          rounded-xl shadow-md transition-all duration-200 
          hover:bg-indigo-50 active:scale-95
          ${isWinning ? 'bg-yellow-200 shadow-lg ring-4 ring-yellow-400' : 'bg-white'}
          ${colorClass}
        `}
        onClick={() => handlePlay(index)}
      >
        {value}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-100">
      {/* Языковой переключатель */}
      <div className="absolute top-4 right-4 flex gap-2">
        <button
          onClick={() => setLanguage('ru')}
          className={`px-3 py-1 rounded-full text-sm font-medium transition ${
            language === 'ru' 
              ? 'bg-indigo-600 text-white shadow-md' 
              : 'bg-white text-indigo-600 hover:bg-indigo-100'
          }`}
        >
          {t.langRu}
        </button>
        <button
          onClick={() => setLanguage('en')}
          className={`px-3 py-1 rounded-full text-sm font-medium transition ${
            language === 'en' 
              ? 'bg-indigo-600 text-white shadow-md' 
              : 'bg-white text-indigo-600 hover:bg-indigo-100'
          }`}
        >
          {t.langEn}
        </button>
      </div>

      {/* Основной контейнер */}
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Заголовок */}
        <h1 className="text-6xl md:text-7xl font-extrabold text-center mb-12 bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 drop-shadow-lg">
          {t.title}
        </h1>

        {/* Две колонки */}
        <div className="flex flex-col lg:flex-row gap-12 items-start justify-center">
          
          {/* ЛЕВАЯ КОЛОНКА: Игровое поле */}
          <div className="flex-1 flex flex-col items-center">
            <div className="mb-6 text-xl font-semibold text-gray-700 bg-white/70 backdrop-blur-sm px-6 py-2 rounded-full shadow-sm">
              {status}
            </div>
            
            <div className="grid grid-cols-3 gap-3 bg-indigo-100/50 p-6 rounded-3xl shadow-xl">
              {currentSquares.map((value, index) => (
                <Square 
                  key={index} 
                  value={value} 
                  index={index} 
                  isWinning={winningLine.includes(index)}
                />
              ))}
            </div>

            {/* Кнопки управления под полем (на мобильных) */}
            <div className="mt-8 flex gap-4 lg:hidden">
              <button
                onClick={() => jumpTo(Math.max(0, currentMove - 1))}
                disabled={currentMove === 0}
                className="px-5 py-2 bg-indigo-500 text-white rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-indigo-600 transition shadow-md"
              >
                {t.prev}
              </button>
              <button
                onClick={() => jumpTo(Math.min(history.length - 1, currentMove + 1))}
                disabled={currentMove === history.length - 1}
                className="px-5 py-2 bg-indigo-500 text-white rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-indigo-600 transition shadow-md"
              >
                {t.next}
              </button>
              <button
                onClick={resetGame}
                className="px-5 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition shadow-md"
              >
                {t.reset}
              </button>
            </div>
          </div>

          {/* ПРАВАЯ КОЛОНКА: История ходов */}
          <div className="flex-1 max-w-md w-full bg-white/60 backdrop-blur-sm rounded-2xl shadow-xl p-6">
            <h2 className="text-2xl font-bold text-indigo-800 mb-4 border-b-2 border-indigo-200 pb-2">
              {t.historyTitle}
            </h2>
            
            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2 custom-scroll">
              {history.map((_, move) => (
                <div key={move} className="flex items-center gap-2">
                  <button
                    onClick={() => jumpTo(move)}
                    className={`
                      flex-1 text-left px-4 py-2 rounded-lg transition-all duration-200
                      ${move === currentMove 
                        ? 'bg-indigo-100 text-indigo-800 font-semibold shadow-inner' 
                        : 'hover:bg-indigo-50 text-gray-700'}
                    `}
                  >
                    {t.move(move)}
                    {move === currentMove && (
                      <span className="ml-2 text-xs text-indigo-500 font-normal">
                        {t.youAreHere}
                      </span>
                    )}
                  </button>
                  {move === history.length - 1 && move !== 0 && !winner && (
                    <span className="text-xs text-indigo-400 animate-pulse">▶</span>
                  )}
                </div>
              ))}
            </div>

            {/* Кнопки управления (десктопная версия) */}
            <div className="hidden lg:flex mt-6 gap-3">
              <button
                onClick={() => jumpTo(Math.max(0, currentMove - 1))}
                disabled={currentMove === 0}
                className="flex-1 px-4 py-2 bg-indigo-500 text-white rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-indigo-600 transition"
              >
                {t.prev}
              </button>
              <button
                onClick={() => jumpTo(Math.min(history.length - 1, currentMove + 1))}
                disabled={currentMove === history.length - 1}
                className="flex-1 px-4 py-2 bg-indigo-500 text-white rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-indigo-600 transition"
              >
                {t.next}
              </button>
              <button
                onClick={resetGame}
                className="flex-1 px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition"
              >
                {t.reset}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Стили для скроллбара */}
      <style>{`
        .custom-scroll::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scroll::-webkit-scrollbar-track {
          background: #e0e7ff;
          border-radius: 10px;
        }
        .custom-scroll::-webkit-scrollbar-thumb {
          background: #818cf8;
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
};

export default TicTacToe;