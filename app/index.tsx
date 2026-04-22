import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Animated, Modal } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useFonts, PressStart2P_400Regular } from '@expo-google-fonts/press-start-2p';
import { createInitialState, startGame, playCard, GameState, Card } from '../src/engine/gameEngine';

export default function GameScreen() {
  const [fontsLoaded] = useFonts({
    PressStart2P_400Regular,
  });

  const [gameState, setGameState] = useState<GameState>(createInitialState());
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [showRules, setShowRules] = useState(false);

  if (!fontsLoaded) return null;

  const handleStartGame = () => {
    setGameState(startGame(gameState, 'blue'));
    setIsTransitioning(true); // Mostrar pantalla de pase
  };

  const handlePlayCard = (cardId: string) => {
    const newState = playCard(gameState, cardId);
    setGameState(newState);
    if (newState.phase === 'PLAYING') {
      setIsTransitioning(true);
    }
  };

  const handleNextTurn = () => {
    setIsTransitioning(false);
  };

  const renderRulesModal = () => (
    <Modal visible={showRules} animationType="fade" transparent={true} onRequestClose={() => setShowRules(false)}>
      <View style={styles.modalBg}>
        <View style={styles.modalContent}>
          <Text style={styles.titleText}>REGLAS DETALLADAS</Text>
          <ScrollView style={styles.modalScroll}>
            <Text style={styles.ruleText}>• Cada jugador comienza con un mazo de 10 Números, 2 Escudos y 2 Repetir.</Text>
            <Text style={styles.ruleText}>• Las cartas solo se pueden jugar 1 vez.</Text>
            <Text style={styles.ruleText}>• Al jugar un Número, haces daño igual al valor de la carta más la suma de tus Números jugados anteriormente (Daño Base Acumulado).</Text>
            <Text style={styles.ruleText}>• ESCUDO: Evade todo el daño del oponente en ese turno y purga el daño acumulado propio para dejar solo el valor de tu última carta jugada.</Text>
            <Text style={styles.ruleText}>• REPETIR: Evade el daño masivo, pero si el oponente tiró un número más alto, recibes la diferencia. Además tú replicas tu número anterior.</Text>
            <Text style={styles.ruleText}>• P1 utilizará el color AZUL y P2 el color ROJO.</Text>
          </ScrollView>
          <TouchableOpacity style={styles.startBtn} onPress={() => setShowRules(false)}>
            <Text style={styles.btnText}>Cerrar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const rulesButton = (
    <TouchableOpacity style={styles.floatingRulesBtn} onPress={() => setShowRules(true)}>
      <Text style={styles.floatingRulesText}>📖 REGLAS</Text>
    </TouchableOpacity>
  );

  const getLogColor = (log: string) => {
    if (log.includes('=== TUR')) return '#fff';
    if (log.includes('P1')) return '#1cb5e0';
    if (log.includes('P2')) return '#ff6b6b';
    if (log.includes('⚠️')) return '#f7971e';
    if (log.includes('🛡️')) return '#00c6ff';
    if (log.includes('💥')) return '#ff4d4d';
    return '#bbb';
  };

  if (gameState.phase === 'SETUP') {
    return (
      <LinearGradient colors={['#141e30', '#243b55']} style={styles.container}>
        {renderRulesModal()}
        {rulesButton}
        <View style={styles.rulesBox}>
          <Text style={styles.titleText}>NUMB3RS TCG</Text>
          <View style={styles.rulesScroll}>
            <Text style={styles.shortIntro}>¡Bienvenido a la Batalla de Daño Acumulado!</Text>
            <Text style={styles.shortIntro}>
              "Tu jugada perfecta es la paciencia: Forzar al oponente a gastar sus defensas, y usar tus cartas para dar el golpe letal con tu mejor tactica"
            </Text>
            <Text style={styles.authorText}>- By S3CR3TM4ST3R</Text>
          </View>
          <TouchableOpacity style={styles.startBtn} onPress={handleStartGame}>
            <Text style={styles.btnText}>¡Comenzar Batalla!</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  }

  if (gameState.phase === 'GAMEOVER') {
    return (
      <LinearGradient colors={['#0f2027', '#203a43', '#2c5364']} style={styles.container}>
        {renderRulesModal()}
        {rulesButton}
        <View style={styles.centerBox}>
          <Text style={styles.winnerText}>{gameState.winner ? `¡${gameState.winner} es el GANADOR!` : '¡Es un Empate!'}</Text>
          <TouchableOpacity style={[styles.startBtn, { marginTop: 20, marginBottom: 10 }]} onPress={() => setGameState(createInitialState())}>
            <Text style={styles.btnText}>Jugar otra vez</Text>
          </TouchableOpacity>
        </View>
        <Text style={{color: '#aaa', fontSize: 14, textAlign: 'center', marginBottom: 5, fontWeight: 'bold'}}>RESUMEN DE LA PARTIDA</Text>
        <View style={[styles.logsArea, { flex: 2, marginBottom: 30 }]}>
          <ScrollView>
            {gameState.logs.map((log, i) => {
              const clr = getLogColor(log);
              return (
                <Text key={i} style={[styles.logText, { color: clr }]}>{log}</Text>
              );
            })}
          </ScrollView>
        </View>
      </LinearGradient>
    );
  }

  const currentPlayerKey = gameState.currentTurn === 'P1' ? 'player1' : 'player2';
  const opponentKey = gameState.currentTurn === 'P1' ? 'player2' : 'player1';
  const currentPlayer = gameState[currentPlayerKey];
  const opponent = gameState[opponentKey];

  // Dynamic Theme Generation
  const isBlue = currentPlayer.color === 'blue';
  const backgroundTheme: [string, string, string] = isBlue
    ? ['#0f2027', '#203a43', '#2c5364'] // Blueish tint
    : ['#2b0200', '#590d08', '#8a1c14']; // Reddish tint

  const numberCardTheme: [string, string] = isBlue
    ? ['#1cb5e0', '#000046']
    : ['#e52d27', '#b31217'];


  if (isTransitioning) {
    const isP1 = currentPlayer.id === 'P1';
    const accentColor = isP1 ? '#1cb5e0' : '#ff6b6b';

    return (
      <LinearGradient colors={['#000000', '#1a1a1a']} style={styles.container}>
        {renderRulesModal()}
        {rulesButton}
        <View style={styles.centerBox}>
          <Text style={styles.winnerText}>Cambio de turno</Text>
          


          <Text style={[styles.subtitleText, { color: accentColor, marginTop: 30 }]}>
            Pásale el control a {currentPlayer.id} ({currentPlayer.name})
          </Text>
          <TouchableOpacity 
            style={[styles.startBtn, { backgroundColor: accentColor, marginTop: 20 }]} 
            onPress={handleNextTurn}
          >
            <Text style={styles.btnText}>Listo, soy {currentPlayer.id}</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  }

  const renderCard = (card: Card, onPress: () => void) => {
    let title = '';
    let bgColor: [string, string] = ['#333333', '#111111'];
    let symbol = '';

    if (card.type === 'NUMBER') {
      title = `${card.value}`;
      bgColor = numberCardTheme;
      symbol = '🗡️';
    } else if (card.type === 'SHIELD') {
      title = 'ESCUDO';
      bgColor = ['#00c6ff', '#0072ff'];
      symbol = '🛡️';
    } else if (card.type === 'REPEAT') {
      title = 'REPETIR';
      bgColor = ['#f7971e', '#ffd200'];
      symbol = '🔁';
    }

    const disabled = card.type === 'REPEAT' && currentPlayer.lastNumberChosen === 0;

    return (
      <TouchableOpacity key={card.id} onPress={disabled ? undefined : onPress} style={{ opacity: disabled ? 0.3 : 1 }}>
        <LinearGradient colors={bgColor} style={styles.card}>
          <Text style={styles.cardSymbol}>{symbol}</Text>
          <Text style={styles.cardTitle}>{title}</Text>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  return (
    <LinearGradient colors={backgroundTheme} style={styles.container}>
      {renderRulesModal()}
      {rulesButton}

      {/* Enemy Area */}
      <View style={styles.enemyArea}>
        <Text style={styles.playerName}>Oponente: {opponent.id}</Text>
        <View style={styles.statsRow}>
          <Text style={styles.hpText}>HP: {opponent.hp}/50</Text>
          <View style={styles.lastPlayedBox}>
            <Text style={styles.lastPlayedLabel}>Último tiro</Text>
            <Text style={styles.lastPlayedValue}>{opponent.lastNumberChosen === 0 ? '-' : opponent.lastNumberChosen}</Text>
          </View>
        </View>
        <Text style={styles.cumulativeDamageText}>
          Daño acumulado total: {opponent.history.reduce((s, c) => s + (c.value || 0), 0)}
        </Text>
      </View>

      {/* Logs Area */}
      <View style={styles.logsArea}>
        <ScrollView>
          {gameState.logs.map((log, i) => {
            const clr = getLogColor(log);
            return (
              <Text key={i} style={[styles.logText, { color: clr }]}>{log}</Text>
            );
          })}
        </ScrollView>
      </View>

      {/* Player Area */}
      <View style={[styles.playerArea, { borderColor: isBlue ? 'rgba(28, 181, 224, 0.4)' : 'rgba(229, 45, 39, 0.4)' }]}>
        <Text style={styles.playerName}>Tú: {currentPlayer.id}</Text>
        <View style={styles.statsRow}>
          <Text style={styles.hpText}>HP: {currentPlayer.hp}/50</Text>
          <View style={styles.lastPlayedBox}>
            <Text style={styles.lastPlayedLabel}>Último tiro</Text>
            <Text style={styles.lastPlayedValue}>{currentPlayer.lastNumberChosen === 0 ? '-' : currentPlayer.lastNumberChosen}</Text>
          </View>
        </View>
        <Text style={styles.cumulativeDamageText}>
          Daño acumulado total: {currentPlayer.history.reduce((s, c) => s + (c.value || 0), 0)}
        </Text>

        <Text style={styles.handTitle}>Tu Mano:</Text>
        <ScrollView horizontal style={styles.handContainer}>
          {currentPlayer.hand.map(card => renderCard(card, () => handlePlayCard(card.id)))}
        </ScrollView>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 50 },
  rulesBox: { flex: 1, margin: 20, padding: 20, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 20 },
  rulesScroll: { marginVertical: 20 },
  titleText: { color: '#00ffaa', fontSize: 28, textAlign: 'center', fontFamily: 'PressStart2P_400Regular', textShadowColor: '#ff0055', textShadowOffset: { width: 4, height: 4 }, textShadowRadius: 0, marginBottom: 15, marginTop: 10, lineHeight: 40 },
  ruleText: { color: '#ccc', fontSize: 16, marginBottom: 12, lineHeight: 22 },
  centerBox: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  enemyArea: { padding: 20, alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.4)', marginHorizontal: 15, marginTop: 10, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  playerArea: { padding: 25, backgroundColor: 'rgba(0,0,0,0.6)', borderTopLeftRadius: 35, borderTopRightRadius: 35, borderTopWidth: 2 },
  logsArea: { flex: 1, marginHorizontal: 20, marginVertical: 15, padding: 15, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 15 },
  logText: { fontSize: 14, marginBottom: 6, fontStyle: 'italic', fontWeight: '500' },
  playerName: { color: '#fff', fontSize: 22, fontWeight: '700', opacity: 0.9 },
  statsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginVertical: 5 },
  hpText: { color: '#00ff88', fontSize: 16, fontFamily: 'PressStart2P_400Regular', textShadowColor: 'rgba(0, 255, 136, 0.5)', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 10 },
  lastPlayedBox: { marginLeft: 20, alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: 15, paddingVertical: 5, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  lastPlayedLabel: { color: '#aaa', fontSize: 10, textTransform: 'uppercase', letterSpacing: 1 },
  lastPlayedValue: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  cumulativeDamageText: { color: '#ffb347', fontSize: 20, fontWeight: 'bold', marginTop: 5, textAlign: 'center', textShadowColor: 'rgba(255, 179, 71, 0.6)', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 8 },
  shieldText: { color: '#00c6ff', fontSize: 16, fontWeight: 'bold', marginTop: 8 },
  winnerText: { color: '#ffd700', fontSize: 38, fontWeight: 'bold', textAlign: 'center', textShadowColor: 'rgba(255, 215, 0, 0.5)', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 15 },
  subtitleText: { color: '#aaa', fontSize: 16, marginTop: 10, textAlign: 'center' },
  handTitle: { color: '#fff', fontSize: 18, fontWeight: '600', marginTop: 15 },
  handContainer: { marginTop: 15, flexDirection: 'row' },
  card: { width: 95, height: 140, marginRight: 12, borderRadius: 12, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.6, shadowRadius: 8, elevation: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  cardSymbol: { fontSize: 32 },
  cardTitle: { color: '#fff', fontSize: 18, fontWeight: '800', marginTop: 12, textShadowColor: 'rgba(0,0,0,0.8)', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 3 },
  startBtn: { backgroundColor: '#00c6ff', paddingVertical: 16, paddingHorizontal: 32, borderRadius: 30, elevation: 6 },
  btnText: { color: '#fff', fontSize: 18, fontWeight: 'bold', textTransform: 'uppercase' },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '85%', maxHeight: '80%', backgroundColor: '#141e30', padding: 25, borderRadius: 20, borderWidth: 2, borderColor: '#00c6ff' },
  modalScroll: { marginVertical: 20 },
  shortIntro: { color: '#ccc', fontSize: 20, marginBottom: 20, lineHeight: 28, textAlign: 'center', fontStyle: 'italic' },
  authorText: { color: '#ffd700', fontSize: 16, fontWeight: 'bold', textAlign: 'right', marginTop: 10 },
  floatingRulesBtn: { position: 'absolute', top: 40, right: 15, backgroundColor: 'rgba(0,0,0,0.4)', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', zIndex: 999 },
  floatingRulesText: { color: '#ccc', fontSize: 10, fontWeight: 'bold', letterSpacing: 1 },
  summaryBox: { backgroundColor: 'rgba(255,255,255,0.05)', padding: 15, borderRadius: 15, width: '90%', marginTop: 20 },
  summaryTitle: { color: '#fff', fontSize: 12, fontWeight: 'bold', marginBottom: 10, textAlign: 'center', opacity: 0.6 }
});
