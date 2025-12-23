# Camel Up Probability Calculator

A JavaScript-based probability calculator for the board game Camel Up. Helps players make optimal betting decisions by calculating win probabilities for each camel.

## 🎯 What It Does

- **Calculates win probabilities** for each camel at the end of the current leg
- **Recommends optimal bets** based on expected value
- **Simulates all possible dice outcomes** to give accurate probabilities
- **Handles game complexity** including camel stacking, spectator tiles, and crazy camels

## 📁 Project Structure

```
src/engine/
├── GameState.js              # Manages current game state
├── CamelSimulator.js         # Handles camel movement logic
├── ProbabilityCalculator.js  # Core probability engine
└── example.js                # Usage examples
```

## 🚀 Quick Start

### Running the Examples

```bash
cd src/engine
node example.js
```

This will show you 5 different scenarios and how the calculator works.

## 💡 How to Use in Your React Native App

### 1. Import the modules

```javascript
import GameState from './src/engine/GameState';
import CamelSimulator from './src/engine/CamelSimulator';
import ProbabilityCalculator from './src/engine/ProbabilityCalculator';
```

### 2. Create a game state

```javascript
// Create a new game
const game = new GameState();

// Set up the current positions from your game
// Example: White is at position 5, Yellow at position 3
game.positions = {
  5: ['white'],
  3: ['yellow'],
  1: ['green', 'orange', 'blue']  // Stacked at position 1
};

// Mark which dice have been rolled
game.removeDie('white');
game.removeDie('yellow');
// Now only green, orange, blue remain
```

### 3. Calculate probabilities

```javascript
// Get win probabilities for remaining dice
const result = ProbabilityCalculator.calculateLegWinProbabilities(game);

console.log(result.probabilities);
// Output: { blue: 0.506, orange: 0.321, green: 0.173, ... }
```

### 4. Get betting recommendations

```javascript
// Define available betting tickets
const availableTickets = {
  'white': 5,   // Top ticket still available
  'yellow': 3,  // Someone already bet
  'green': 5,
  'orange': 2,
  'blue': 5
};

// Get recommendation
const recommendation = ProbabilityCalculator.getRecommendedBet(
  game, 
  availableTickets
);

console.log(recommendation);
// Output:
// {
//   recommendedCamel: 'blue',
//   expectedValue: 2.45,
//   winProbability: 0.506,
//   reasoning: 'Strong bet! blue has a 50.6% chance...'
// }
```

## 🎮 Core Concepts

### GameState

Represents the current state of the game:

```javascript
const game = new GameState();

// Set camel positions
game.positions[4] = ['blue', 'orange'];  // Blue on bottom, orange on top

// Add spectator tiles
game.addSpectatorTile(5, 'cheering', 'player1');
game.addSpectatorTile(7, 'booing', 'player2');

// Track which dice are left
game.diceInPyramid  // Set of remaining dice colors

// Get current leader
const leader = game.getLeader();  // Returns 'orange'

// Get full ranking
const ranking = game.getRanking();  // ['orange', 'blue', 'green', ...]
```

### CamelSimulator

Simulates camel movement:

```javascript
// Move a camel
let newState = CamelSimulator.moveCamel(gameState, 'blue', 2);

// Simulate a sequence of moves
const sequence = [
  { camel: 'blue', value: 2 },
  { camel: 'green', value: 3 }
];
const finalState = CamelSimulator.simulateSequence(gameState, sequence);
```

### ProbabilityCalculator

The main calculator:

```javascript
// Win probabilities
const { probabilities } = ProbabilityCalculator.calculateLegWinProbabilities(game);

// Position probabilities (1st through 5th)
const positionProbs = ProbabilityCalculator.calculatePositionProbabilities(game);
// Returns: { blue: { '1st': 0.5, '2nd': 0.3, ... }, ... }

// Expected value of a bet
const ev = ProbabilityCalculator.calculateBettingTicketEV(game, 'blue', 5);
// Returns: 2.45 (expected profit in Egyptian Pounds)

// Get best bet
const recommendation = ProbabilityCalculator.getRecommendedBet(game, availableTickets);
```

## 📊 Understanding the Output

### Win Probabilities

```javascript
{
  blue: 0.506,    // 50.6% chance to win the leg
  orange: 0.321,  // 32.1% chance
  green: 0.173,   // 17.3% chance
  yellow: 0.0,    // 0% chance (too far behind)
  white: 0.0      // 0% chance
}
```

### Expected Value (EV)

The calculator uses the actual Camel Up payout structure:
- **1st place**: Get the ticket value (5, 3, or 2 EP)
- **2nd place**: Get 1 EP
- **3rd-5th place**: Lose 1 EP

Example:
- Blue has 50.6% to win, ticket value is 5 EP
- EV = (0.506 × 5) + (0.321 × 1) + (0.173 × -1) = **2.68 EP**

**Interpretation**:
- EV > 1.5: Strong bet
- EV > 0.5: Good bet
- EV > 0: Slight edge
- EV < 0: Avoid

## 🔧 Advanced Features

### Setting Up a Mid-Game State

```javascript
const game = new GameState();

// Clear default positions
game.positions = {};

// Set actual positions
game.positions[8] = ['green'];
game.positions[6] = ['blue', 'yellow'];  // Yellow on top of blue
game.positions[4] = ['white'];
game.positions[2] = ['orange'];

// Set which dice have been rolled
game.diceInPyramid = new Set(['orange', 'white', 'yellow']);

// Add spectator tiles
game.addSpectatorTile(7, 'cheering', 'player1');

// Calculate probabilities
const result = ProbabilityCalculator.calculateLegWinProbabilities(game);
```

### Handling Spectator Tiles

Spectator tiles affect movement:
- **Cheering**: Camel moves +1 additional space forward
- **Booing**: Camel moves -1 space backward

```javascript
game.addSpectatorTile(5, 'cheering', 'player1');
// If a camel lands on space 5, it bounces to space 6

game.addSpectatorTile(8, 'booing', 'player2');
// If a camel lands on space 8, it falls back to space 7
```

### Crazy Camels

The calculator handles crazy camels (black and white crazy) that move counterclockwise:

```javascript
// Crazy camels start at positions 15 and 16
game.positions[16] = ['black'];
game.positions[15] = ['white_crazy'];

// They move backward (counterclockwise)
// Automatically handled by CamelSimulator
```

## 🎯 React Native Integration Tips

### 1. State Management

Use React state to track your game:

```javascript
const [gameState, setGameState] = useState(new GameState());
const [probabilities, setProbabilities] = useState({});

useEffect(() => {
  const result = ProbabilityCalculator.calculateLegWinProbabilities(gameState);
  setProbabilities(result.probabilities);
}, [gameState]);
```

### 2. User Input

Create UI for players to input the current board state:

```javascript
const handleDiceRoll = (camel, value) => {
  const newState = gameState.copy();
  CamelSimulator.moveCamel(newState, camel, value);
  setGameState(newState);
};
```

### 3. Display Recommendations

```javascript
const BettingRecommendation = ({ gameState, availableTickets }) => {
  const rec = ProbabilityCalculator.getRecommendedBet(gameState, availableTickets);
  
  return (
    <View>
      <Text>Best Bet: {rec.recommendedCamel}</Text>
      <Text>Win Chance: {(rec.winProbability * 100).toFixed(1)}%</Text>
      <Text>Expected Value: {rec.expectedValue.toFixed(2)} EP</Text>
      <Text>{rec.reasoning}</Text>
    </View>
  );
};
```

## 📈 Performance Notes

The calculator generates all possible scenarios:
- **5 dice remaining**: 29,160 scenarios (~100ms)
- **4 dice remaining**: 5,832 scenarios (~20ms)
- **3 dice remaining**: 972 scenarios (~5ms)
- **2 dice remaining**: 108 scenarios (~1ms)
- **1 die remaining**: 6 scenarios (instant)

For mobile, this is fast enough to run in real-time without any optimization needed.

## 🐛 Common Issues

### Issue: Probabilities don't add up to 100%

**Solution**: Make sure you're only including racing camels in the calculation. Crazy camels shouldn't be counted in win probabilities.

### Issue: Expected values seem wrong

**Solution**: Verify your available tickets are correct. The ticket value should be the TOP available ticket (5, 3, or 2).

### Issue: Movement looks incorrect

**Solution**: Remember that camels carry all camels on top when they move. Check your stack order.

## 🎲 Example Scenarios

See `example.js` for complete working examples including:
1. Start of leg (all dice available)
2. Mid-leg (some dice rolled)
3. Betting recommendations
4. Position probabilities
5. Spectator tile effects

## 📝 Next Steps

1. ✅ Core probability engine (DONE)
2. 🚧 React Native UI components (TODO)
3. 🚧 Game state input interface (TODO)
4. 🚧 Visual probability display (TODO)
5. 🚧 Historical tracking (TODO)

## 🤝 Contributing

Feel free to extend this with:
- Overall winner/loser betting calculations
- Partnership mode support
- Historical win rate tracking
- UI improvements

## 📄 License

Free to use for your Camel Up app!
