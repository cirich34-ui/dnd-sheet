// DiceContext.jsx — общий доступ к дайсеру со всего приложения.
// Любой компонент может вызвать rollDice(...) — панель откроется и покажет результат.
import { createContext, useContext, useState, useCallback } from 'react';
import { roll as rollEngine, parseFormula } from '../dice.js';

const DiceContext = createContext(null);

export function DiceProvider({ children }) {
  const [open, setOpen] = useState(false);
  const [history, setHistory] = useState([]);
  const [lastRoll, setLastRoll] = useState(null);
  const [rolling, setRolling] = useState(false);

  // Бросок по формуле-объекту {count,sides,modifier}, с подписью и режимом
  const doRoll = useCallback((formula, { label = '', mode = 'normal' } = {}) => {
    setOpen(true);
    setRolling(true);
    const result = rollEngine(formula, mode);
    // короткая анимация «крутёжки»
    setTimeout(() => {
      setRolling(false);
      setLastRoll({ ...result, label, id: Date.now() });
      setHistory((h) => [{ ...result, label, id: Date.now() }, ...h].slice(0, 30));
    }, 600);
  }, []);

  // Бросок по текстовой формуле ("2к6+3")
  const rollText = useCallback((text, opts) => {
    const f = parseFormula(text);
    if (!f) return false;
    doRoll(f, opts);
    return true;
  }, [doRoll]);

  // Бросок к20 + модификатор (для бросков с листа)
  const rollCheck = useCallback((modifier, label, mode = 'normal') => {
    doRoll({ count: 1, sides: 20, modifier }, { label, mode });
  }, [doRoll]);

  const clearHistory = useCallback(() => setHistory([]), []);

  return (
    <DiceContext.Provider value={{
      open, setOpen, history, lastRoll, rolling,
      doRoll, rollText, rollCheck, clearHistory,
    }}>
      {children}
    </DiceContext.Provider>
  );
}

export function useDice() {
  return useContext(DiceContext);
}
