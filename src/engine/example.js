/**
 * example.js
 * Example usage of the Camel Up probability calculator
 */

// In a real React Native app, you'd import these
// For Node.js testing:
const GameState = require('./GameState.js');
const CamelSimulator = require('./CamelSimulator.js');
const ProbabilityCalculator = require('./ProbabilityCalculator.js');

// ============================================
// EXAMPLE 1: Calculate probabilities at start of leg
// ============================================
function example1_StartOfLeg() {
  console.log('=== EXAMPLE 1: Start of Leg ===\n');
  
  // Create a new game (all camels at position 1)
  const game = new GameState();
  
  console.log(game.toString());
  
  // Calculate win probabilities
  const result = ProbabilityCalculator.calculateLegWinProbabilities(game);
  
  console.log(`\nTotal possible scenarios: ${result.totalScenarios}`);
  console.log('\nWin probabilities:');
  
  const formatted = ProbabilityCalculator.formatProbabilities(result.probabilities);
  formatted.forEach(item => {
    console.log(`  ${item.camel}: ${item.percentage}`);
  });
}

// ============================================
// EXAMPLE 2: Mid-leg scenario with some dice rolled
// ============================================
function example2_MidLeg() {
  console.log('\n\n=== EXAMPLE 2: Mid-Leg Scenario ===\n');
  
  // Create game state
  const game = new GameState();
  
  // Simulate that white rolled a 2, and yellow rolled a 3
  let state = game.copy();
  state = CamelSimulator.moveCamel(state, 'white', 2);
  state = CamelSimulator.moveCamel(state, 'yellow', 3);
  
  console.log(state.toString());
  console.log(`Dice remaining: ${state.getRemainingDice().join(', ')}\n`);
  
  // Calculate probabilities
  const result = ProbabilityCalculator.calculateLegWinProbabilities(state);
  
  console.log(`Total scenarios: ${result.totalScenarios}`);
  console.log('\nWin probabilities:');
  
  const formatted = ProbabilityCalculator.formatProbabilities(result.probabilities);
  formatted.forEach(item => {
    console.log(`  ${item.camel}: ${item.percentage}`);
  });
}

// ============================================
// EXAMPLE 3: Get betting recommendation
// ============================================
function example3_BettingRecommendation() {
  console.log('\n\n=== EXAMPLE 3: Betting Recommendation ===\n');
  
  // Create a game state where blue is ahead
  const game = new GameState();
  let state = game.copy();
  
  // Move blue ahead
  state = CamelSimulator.moveCamel(state, 'blue', 3);
  state = CamelSimulator.moveCamel(state, 'orange', 2);
  
  console.log(state.toString());
  
  // Available betting tickets (top ticket for each camel)
  const availableTickets = {
    'white': 5,   // No one has bet on white yet
    'yellow': 5,  // No one has bet on yellow yet
    'green': 5,   // No one has bet on green yet
    'orange': 3,  // Someone already took the 5-ticket
    'blue': 2     // Two people already bet on blue
  };
  
  console.log('\nAvailable tickets:');
  for (let camel in availableTickets) {
    console.log(`  ${camel}: ${availableTickets[camel]} EP`);
  }
  
  // Get recommendation
  const recommendation = ProbabilityCalculator.getRecommendedBet(state, availableTickets);
  
  console.log('\n--- RECOMMENDATION ---');
  console.log(`Best bet: ${recommendation.recommendedCamel}`);
  console.log(`Expected value: ${recommendation.expectedValue.toFixed(2)} EP`);
  console.log(`Win probability: ${(recommendation.winProbability * 100).toFixed(1)}%`);
  console.log(`\n${recommendation.reasoning}`);
  
  console.log('\nAll expected values:');
  for (let camel in recommendation.allExpectedValues) {
    const ev = recommendation.allExpectedValues[camel];
    console.log(`  ${camel}: ${ev.toFixed(2)} EP`);
  }
}

// ============================================
// EXAMPLE 4: Position probabilities
// ============================================
function example4_PositionProbabilities() {
  console.log('\n\n=== EXAMPLE 4: Position Probabilities ===\n');
  
  const game = new GameState();
  let state = game.copy();
  
  // Roll a few dice
  state = CamelSimulator.moveCamel(state, 'green', 3);
  state = CamelSimulator.moveCamel(state, 'blue', 2);
  
  console.log(state.toString());
  
  const positionProbs = ProbabilityCalculator.calculatePositionProbabilities(state);
  
  console.log('Position probabilities:\n');
  
  for (let camel of state.racingCamels) {
    console.log(`${camel}:`);
    for (let position in positionProbs[camel]) {
      const prob = (positionProbs[camel][position] * 100).toFixed(1);
      console.log(`  ${position}: ${prob}%`);
    }
    console.log();
  }
}

// ============================================
// EXAMPLE 5: With spectator tiles
// ============================================
function example5_SpectatorTiles() {
  console.log('\n\n=== EXAMPLE 5: Spectator Tiles ===\n');
  
  const game = new GameState();
  let state = game.copy();
  
  // Add some spectator tiles
  state.addSpectatorTile(3, 'cheering', 'player1');  // Space 3: cheering
  state.addSpectatorTile(5, 'booing', 'player2');    // Space 5: booing
  
  console.log(state.toString());
  
  // Roll some dice and see how spectator tiles affect movement
  console.log('\nRolling white (2)...');
  state = CamelSimulator.moveCamel(state, 'white', 2);
  console.log(state.toString());
  
  // Calculate probabilities
  const result = ProbabilityCalculator.calculateLegWinProbabilities(state);
  console.log('\nWin probabilities:');
  const formatted = ProbabilityCalculator.formatProbabilities(result.probabilities);
  formatted.forEach(item => {
    console.log(`  ${item.camel}: ${item.percentage}`);
  });
}

// ============================================
// Run all examples
// ============================================
console.log('╔═══════════════════════════════════════╗');
console.log('║  CAMEL UP PROBABILITY CALCULATOR     ║');
console.log('╚═══════════════════════════════════════╝\n');

example1_StartOfLeg();
example2_MidLeg();
example3_BettingRecommendation();
example4_PositionProbabilities();
example5_SpectatorTiles();

console.log('\n\n=== Examples Complete ===\n');
