export type CardType = 'NUMBER' | 'SHIELD' | 'REPEAT';

export interface Card {
  id: string;
  type: CardType;
  value?: number; // Only for NUMBER cards
}

export interface Player {
  id: 'P1' | 'P2';
  name: string;
  color: 'blue' | 'red';
  hp: number;
  hand: Card[];
  history: Card[]; // Stores the played values for combo
  lastNumberChosen: number; // Stores the last actual numerical card played
}

export type GamePhase = 'SETUP' | 'PLAYING' | 'GAMEOVER';

export interface GameState {
  player1: Player;
  player2: Player;
  currentTurn: 'P1' | 'P2';
  turnCount: number;
  phase: GamePhase;
  winner: 'P1' | 'P2' | null;
  logs: string[];
}

const generateHand = (): Card[] => {
  const hand: Card[] = [];
  // 10 Number Cards (1 to 10)
  for (let i = 1; i <= 10; i++) {
    hand.push({ id: `NUM_${i}_${Date.now()}_${Math.random()}`, type: 'NUMBER', value: i });
  }
  // 2 Repeat Cards
  for (let i = 1; i <= 2; i++) {
    hand.push({ id: `REPEAT_${i}_${Date.now()}_${Math.random()}`, type: 'REPEAT' });
  }
  // 2 Shield Cards
  for (let i = 1; i <= 2; i++) {
    hand.push({ id: `SHIELD_${i}_${Date.now()}_${Math.random()}`, type: 'SHIELD' });
  }
  return hand; 
};

export const createInitialState = (): GameState => {
  return {
    player1: {
      id: 'P1',
      name: 'Jugador 1',
      color: 'blue',
      hp: 50,
      hand: [],
      history: [],
      lastNumberChosen: 0,
    },
    player2: {
      id: 'P2',
      name: 'Jugador 2',
      color: 'red',
      hp: 50,
      hand: [],
      history: [],
      lastNumberChosen: 0,
    },
    currentTurn: 'P1',
    turnCount: 0,
    phase: 'SETUP',
    winner: null,
    logs: [],
  };
};

export const startGame = (state: GameState, p1Color: 'blue' | 'red'): GameState => {
  const firstTurn = Math.random() < 0.5 ? 'P1' : 'P2';
  return {
    ...state,
    player1: {
      ...state.player1,
      color: p1Color,
      hand: generateHand()
    },
    player2: {
      ...state.player2,
      color: p1Color === 'blue' ? 'red' : 'blue',
      hand: generateHand()
    },
    currentTurn: firstTurn,
    turnCount: 1,
    phase: 'PLAYING',
    logs: ["La partida ha comenzado.", `=== TURNO 1 (${firstTurn}) ===`],
  };
};

// Helper to sum history
const getCumulativeDamage = (player: Player): number => {
  return player.history.reduce((sum, card) => sum + (card.value || 0), 0);
};

export const playCard = (state: GameState, cardId: string): GameState => {
  if (state.phase !== 'PLAYING') return state;

  const currentPlayerKey = state.currentTurn === 'P1' ? 'player1' : 'player2';
  const opponentKey = state.currentTurn === 'P1' ? 'player2' : 'player1';
  
  const currentPlayer = { ...state[currentPlayerKey] };
  const opponent = { ...state[opponentKey] };
  
  const cardIndex = currentPlayer.hand.findIndex(c => c.id === cardId);
  if (cardIndex === -1) return state; // Invalid card

  const card = currentPlayer.hand[cardIndex];
  
  // Rule: Cannot play Repeat on first round / empty history
  if (card.type === 'REPEAT' && currentPlayer.lastNumberChosen === 0) {
    return state; 
  }

  // Remove card from hand
  currentPlayer.hand = [...currentPlayer.hand];
  currentPlayer.hand.splice(cardIndex, 1);

  const logs = [...state.logs];
  let damageTaken = 0;
  let penaltyTaken = 0;
  
  const incomingDamage = getCumulativeDamage(opponent);

  switch (card.type) {
    case 'NUMBER':
      // Take standard damage
      damageTaken = incomingDamage;
      currentPlayer.hp = Math.max(0, currentPlayer.hp - damageTaken);
      
      const dmgText = damageTaken > 0 ? `recibe ${damageTaken} de daño` : `no recibe daño`;
      
      // Accumulate my own
      currentPlayer.history = [...currentPlayer.history, card];
      currentPlayer.lastNumberChosen = card.value || 0;
      const myAccum = getCumulativeDamage(currentPlayer);
      
      logs.unshift(`💥 ${currentPlayer.id} tira ${card.value}, ${dmgText}, acumula ${myAccum} de daño`);
      break;

    case 'REPEAT':
      // Evades standard damage!
      // Calc penalty (difference)
      const myLastVal = currentPlayer.lastNumberChosen;
      const oppLastVal = opponent.lastNumberChosen;
      
      let pnlText = "no recibe daño";
      if (oppLastVal > myLastVal) {
        penaltyTaken = oppLastVal - myLastVal;
        currentPlayer.hp = Math.max(0, currentPlayer.hp - penaltyTaken);
        pnlText = `recibe ${penaltyTaken} de daño (Penalización)`;
      }

      // Add duplicated card to history
      currentPlayer.history = [...currentPlayer.history, { id: `NUM_REP_${Date.now()}`, type: 'NUMBER', value: myLastVal }];
      const myAccumR = getCumulativeDamage(currentPlayer);
      
      logs.unshift(`🔁 ${currentPlayer.id} tira REPETIR (copiando el ${myLastVal}), ${pnlText}, acumula ${myAccumR} de daño`);
      break;

    case 'SHIELD':
      // Evades standard damage!
      // Wipes own cumulative base damage but keeps the last card (Option B)
      if (currentPlayer.history.length > 0) {
        const lastCard = currentPlayer.history[currentPlayer.history.length - 1];
        currentPlayer.history = [lastCard];
      } else {
        currentPlayer.history = [];
      }
      
      const myAccumS = getCumulativeDamage(currentPlayer);
      logs.unshift(`🛡️ ${currentPlayer.id} tira ESCUDO, no recibe daño y purga su historial (queda con ${myAccumS} de daño)`);
      break;
  }

  // Check win condition
  let phase: GamePhase = state.phase;
  let winner = state.winner;
  if (currentPlayer.hp <= 0 && opponent.hp <= 0) {
    phase = 'GAMEOVER';
    logs.unshift(`¡Empate técnico! ¡Ambos cayeron simultáneamente!`);
  } else if (currentPlayer.hp <= 0) {
    phase = 'GAMEOVER';
    winner = opponent.id;
    logs.unshift(`¡${opponent.id} obtiene la victoria!`);
  } else if (opponent.hp <= 0) { // Should not happen since OPP doesn't take damage during my turn anymore
    phase = 'GAMEOVER';
    winner = currentPlayer.id;
    logs.unshift(`¡${currentPlayer.id} obtiene la victoria!`);
  }

  // Next round logic
  const nextTurnCount = state.turnCount + 1;
  if (phase === 'PLAYING') {
    logs.unshift(`=== TURNO ${nextTurnCount} (${opponent.id}) ===`);
  }

  return {
    ...state,
    [currentPlayerKey]: currentPlayer,
    [opponentKey]: opponent,
    currentTurn: opponent.id,
    turnCount: nextTurnCount,
    phase,
    winner,
    logs: logs.slice(0, 80),
  };
};
