# React Native Integration Guide

This guide shows you how to integrate the Camel Up probability calculator into your React Native app.

## 📱 Step 1: Project Setup

### Option A: Using Expo (Recommended for beginners)

```bash
npx create-expo-app CamelUpHelper
cd CamelUpHelper
```

### Option B: Using React Native CLI

```bash
npx react-native init CamelUpHelper
cd CamelUpHelper
```

## 📂 Step 2: Add the Engine Code

Copy the engine files into your project:

```
CamelUpHelper/
├── src/
│   ├── engine/           # Copy all .js files here
│   │   ├── GameState.js
│   │   ├── CamelSimulator.js
│   │   └── ProbabilityCalculator.js
│   ├── screens/          # Your app screens
│   └── components/       # Your UI components
```

## 🎨 Step 3: Create a Simple UI

Here's a minimal working example:

### App.js

```javascript
import React, { useState } from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import GameStateInput from './src/components/GameStateInput';
import ProbabilityDisplay from './src/components/ProbabilityDisplay';
import BettingRecommendation from './src/components/BettingRecommendation';

export default function App() {
  const [gameState, setGameState] = useState(null);

  return (
    <ScrollView style={styles.container}>
      <GameStateInput onGameStateChange={setGameState} />
      {gameState && (
        <>
          <ProbabilityDisplay gameState={gameState} />
          <BettingRecommendation gameState={gameState} />
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
});
```

## 🎯 Step 4: Create Components

### src/components/GameStateInput.js

```javascript
import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet } from 'react-native';
import GameState from '../engine/GameState';
import CamelSimulator from '../engine/CamelSimulator';

export default function GameStateInput({ onGameStateChange }) {
  const [selectedCamel, setSelectedCamel] = useState('blue');
  const [diceValue, setDiceValue] = useState('2');
  const [gameState, setGameState] = useState(new GameState());

  const handleRollDice = () => {
    const value = parseInt(diceValue);
    if (value >= 1 && value <= 3) {
      const newState = gameState.copy();
      CamelSimulator.moveCamel(newState, selectedCamel, value);
      setGameState(newState);
      onGameStateChange(newState);
    }
  };

  const handleReset = () => {
    const newState = new GameState();
    setGameState(newState);
    onGameStateChange(newState);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Input Dice Rolls</Text>
      
      <View style={styles.inputRow}>
        <Text>Camel:</Text>
        {['white', 'yellow', 'green', 'orange', 'blue'].map(color => (
          <Button
            key={color}
            title={color}
            onPress={() => setSelectedCamel(color)}
            color={selectedCamel === color ? '#007AFF' : '#999'}
          />
        ))}
      </View>

      <View style={styles.inputRow}>
        <Text>Value:</Text>
        {[1, 2, 3].map(val => (
          <Button
            key={val}
            title={val.toString()}
            onPress={() => setDiceValue(val.toString())}
            color={diceValue === val.toString() ? '#007AFF' : '#999'}
          />
        ))}
      </View>

      <View style={styles.buttonRow}>
        <Button title="Roll Dice" onPress={handleRollDice} />
        <Button title="Reset" onPress={handleReset} color="#ff3b30" />
      </View>

      <Text style={styles.status}>
        Dice remaining: {gameState.getRemainingDice().join(', ')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 10,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 15,
  },
  status: {
    marginTop: 10,
    fontStyle: 'italic',
    color: '#666',
  },
});
```

### src/components/ProbabilityDisplay.js

```javascript
import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import ProbabilityCalculator from '../engine/ProbabilityCalculator';

export default function ProbabilityDisplay({ gameState }) {
  const probabilities = useMemo(() => {
    const result = ProbabilityCalculator.calculateLegWinProbabilities(gameState);
    return ProbabilityCalculator.formatProbabilities(result.probabilities);
  }, [gameState]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Win Probabilities</Text>
      
      {probabilities.map((item, index) => (
        <View key={item.camel} style={styles.row}>
          <View style={styles.rank}>
            <Text style={styles.rankText}>{index + 1}</Text>
          </View>
          <Text style={styles.camel}>{item.camel}</Text>
          <View style={styles.barContainer}>
            <View 
              style={[
                styles.bar, 
                { width: `${item.probability * 100}%` }
              ]} 
            />
          </View>
          <Text style={styles.percentage}>{item.percentage}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  rank: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  rankText: {
    color: 'white',
    fontWeight: 'bold',
  },
  camel: {
    width: 70,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  barContainer: {
    flex: 1,
    height: 20,
    backgroundColor: '#e0e0e0',
    borderRadius: 10,
    overflow: 'hidden',
    marginRight: 10,
  },
  bar: {
    height: '100%',
    backgroundColor: '#4CAF50',
  },
  percentage: {
    width: 50,
    textAlign: 'right',
    fontWeight: '600',
  },
});
```

### src/components/BettingRecommendation.js

```javascript
import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TextInput } from 'react-native';
import ProbabilityCalculator from '../engine/ProbabilityCalculator';

export default function BettingRecommendation({ gameState }) {
  // Default: all 5-value tickets available
  const [availableTickets, setAvailableTickets] = useState({
    white: 5,
    yellow: 5,
    green: 5,
    orange: 5,
    blue: 5,
  });

  const recommendation = useMemo(() => {
    return ProbabilityCalculator.getRecommendedBet(gameState, availableTickets);
  }, [gameState, availableTickets]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Betting Recommendation</Text>
      
      {/* Show ticket availability */}
      <Text style={styles.subtitle}>Available Tickets:</Text>
      {Object.entries(availableTickets).map(([camel, value]) => (
        <View key={camel} style={styles.ticketRow}>
          <Text style={styles.camelName}>{camel}:</Text>
          <TextInput
            style={styles.input}
            value={value.toString()}
            keyboardType="numeric"
            onChangeText={(text) => {
              const num = parseInt(text) || 0;
              if (num >= 0 && num <= 5) {
                setAvailableTickets({...availableTickets, [camel]: num});
              }
            }}
          />
          <Text>EP</Text>
        </View>
      ))}

      {/* Show recommendation */}
      <View style={styles.recommendation}>
        <Text style={styles.recommendTitle}>Best Bet:</Text>
        <Text style={styles.recommendCamel}>
          {recommendation.recommendedCamel.toUpperCase()}
        </Text>
        <Text style={styles.ev}>
          Expected Value: {recommendation.expectedValue.toFixed(2)} EP
        </Text>
        <Text style={styles.winChance}>
          Win Chance: {(recommendation.winProbability * 100).toFixed(1)}%
        </Text>
        <Text style={styles.reasoning}>
          {recommendation.reasoning}
        </Text>
      </View>

      {/* Show all EVs */}
      <Text style={styles.subtitle}>All Expected Values:</Text>
      {Object.entries(recommendation.allExpectedValues)
        .sort((a, b) => b[1] - a[1])
        .map(([camel, ev]) => (
          <View key={camel} style={styles.evRow}>
            <Text style={styles.evCamel}>{camel}</Text>
            <Text style={[
              styles.evValue,
              { color: ev > 0 ? '#4CAF50' : '#f44336' }
            ]}>
              {ev.toFixed(2)} EP
            </Text>
          </View>
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 15,
    marginBottom: 10,
  },
  ticketRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  camelName: {
    width: 80,
    textTransform: 'capitalize',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 5,
    width: 50,
    marginRight: 5,
    textAlign: 'center',
  },
  recommendation: {
    backgroundColor: '#e3f2fd',
    padding: 15,
    borderRadius: 10,
    marginTop: 15,
  },
  recommendTitle: {
    fontSize: 14,
    color: '#666',
  },
  recommendCamel: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#007AFF',
    marginVertical: 5,
  },
  ev: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 5,
  },
  winChance: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  reasoning: {
    fontSize: 14,
    fontStyle: 'italic',
    color: '#555',
  },
  evRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
  },
  evCamel: {
    textTransform: 'capitalize',
  },
  evValue: {
    fontWeight: '600',
  },
});
```

## 🚀 Step 5: Run Your App

### For Expo:

```bash
npx expo start
```

Then press:
- `i` for iOS simulator
- `a` for Android emulator
- Scan QR code with Expo Go app on your phone

### For React Native CLI:

```bash
# iOS
npx react-native run-ios

# Android
npx react-native run-android
```

## 🎯 What You'll Have

A working Camel Up helper app that:
1. ✅ Lets you input dice rolls as they happen
2. ✅ Shows real-time win probabilities
3. ✅ Recommends the best betting ticket
4. ✅ Shows expected value for all bets
5. ✅ Updates automatically after each roll

## 🔄 Next Features to Add

1. **Board Visualization**: Show camel positions visually
2. **Spectator Tiles**: Add UI to place spectator tiles
3. **Overall Winner Betting**: Track and calculate overall game winner
4. **History**: Save past games and see how accurate predictions were
5. **Multiple Players**: Track different players' bets
6. **Partnership Mode**: Support for 6+ player games

## 💡 Tips

### Performance
- The calculations are fast enough for real-time use
- No need for debouncing or optimization for typical game states

### State Management
- For a more complex app, consider using Context API or Redux
- Current simple useState is fine for this use case

### Styling
- These examples use basic React Native styling
- Consider using a UI library like React Native Paper or NativeBase
- Or use Tailwind with NativeWind for utility-first styling

### Data Persistence
- Use AsyncStorage to save game states
- Implement save/load functionality for resuming games

## 🐛 Troubleshooting

### Module not found errors
```javascript
// Make sure exports are correct in each engine file
export default GameState;  // ES6
// OR
module.exports = GameState;  // CommonJS
```

### Performance issues
- Only recalculate when game state actually changes
- Use `useMemo` for probability calculations

### UI not updating
- Make sure you're creating a new game state object (use `.copy()`)
- Don't mutate the existing state directly

## 📚 Additional Resources

- [React Native Documentation](https://reactnative.dev/)
- [Expo Documentation](https://docs.expo.dev/)
- [React Navigation](https://reactnavigation.org/) - For multi-screen apps
- [AsyncStorage](https://react-native-async-storage.github.io/async-storage/) - For data persistence

## 🎓 Learning Path

1. Start with the simple example above
2. Add board visualization
3. Implement spectator tiles
4. Add game history tracking
5. Build multi-player support
6. Add overall winner calculations

Each feature builds on the previous one, making it easy to grow your app!
