/**
 * ProbabilityCalculator.js
 * Calculates win probabilities for each camel based on current game state
 */

// Import CamelSimulator if in Node.js environment
const CamelSimulator = typeof require !== 'undefined' ? require('./CamelSimulator.js') : window.CamelSimulator;

class ProbabilityCalculator {
  /**
   * Calculate the probability of each camel winning the current leg
   * @param {GameState} gameState - Current game state
   * @returns {Object} { probabilities: {camel: probability}, totalScenarios: number }
   */
  static calculateLegWinProbabilities(gameState) {
    const remainingDice = gameState.getRemainingDice();
    
    // If no dice remain, the current leader has already won
    if (remainingDice.length === 0) {
      const leader = gameState.getLeader();
      const probabilities = {};
      gameState.racingCamels.forEach(camel => {
        probabilities[camel] = camel === leader ? 1.0 : 0.0;
      });
      return { probabilities, totalScenarios: 1 };
    }
    
    // Generate all possible dice sequences
    const sequences = CamelSimulator.generateAllSequences(remainingDice);
    
    // Count wins for each camel
    const winCounts = {};
    gameState.racingCamels.forEach(camel => {
      winCounts[camel] = 0;
    });
    
    // Simulate each sequence and record the winner
    for (let sequence of sequences) {
      const finalState = CamelSimulator.simulateSequence(gameState, sequence);
      const winner = finalState.getLeader();
      winCounts[winner]++;
    }
    
    // Convert counts to probabilities
    const totalScenarios = sequences.length;
    const probabilities = {};
    for (let camel in winCounts) {
      probabilities[camel] = winCounts[camel] / totalScenarios;
    }
    
    return { probabilities, totalScenarios };
  }
  
  /**
   * Calculate probabilities for each position (1st through 5th)
   * @param {GameState} gameState
   * @returns {Object} { camel: { 1st: prob, 2nd: prob, ... } }
   */
  static calculatePositionProbabilities(gameState) {
    const remainingDice = gameState.getRemainingDice();
    
    if (remainingDice.length === 0) {
      // Leg is over, use current ranking
      const ranking = gameState.getRanking();
      const result = {};
      ranking.forEach((camel, index) => {
        result[camel] = {
          '1st': index === 0 ? 1.0 : 0.0,
          '2nd': index === 1 ? 1.0 : 0.0,
          '3rd': index === 2 ? 1.0 : 0.0,
          '4th': index === 3 ? 1.0 : 0.0,
          '5th': index === 4 ? 1.0 : 0.0
        };
      });
      return result;
    }
    
    // Initialize counters
    const positionCounts = {};
    gameState.racingCamels.forEach(camel => {
      positionCounts[camel] = { '1st': 0, '2nd': 0, '3rd': 0, '4th': 0, '5th': 0 };
    });
    
    // Generate and simulate all sequences
    const sequences = CamelSimulator.generateAllSequences(remainingDice);
    
    for (let sequence of sequences) {
      const finalState = CamelSimulator.simulateSequence(gameState, sequence);
      const ranking = finalState.getRanking();
      
      ranking.forEach((camel, index) => {
        const position = ['1st', '2nd', '3rd', '4th', '5th'][index];
        positionCounts[camel][position]++;
      });
    }
    
    // Convert to probabilities
    const totalScenarios = sequences.length;
    const probabilities = {};
    
    for (let camel in positionCounts) {
      probabilities[camel] = {};
      for (let position in positionCounts[camel]) {
        probabilities[camel][position] = positionCounts[camel][position] / totalScenarios;
      }
    }
    
    return probabilities;
  }
  
  /**
   * Calculate expected value of betting on a specific camel
   * Betting ticket payouts: 1st = ticket value (5, 3, or 2), 2nd = 1 EP, else = -1 EP
   * @param {GameState} gameState
   * @param {string} camel
   * @param {number} ticketValue - The current top ticket value (5, 3, or 2)
   * @returns {number} Expected value in Egyptian Pounds
   */
  static calculateBettingTicketEV(gameState, camel, ticketValue) {
    const positionProbs = this.calculatePositionProbabilities(gameState);
    const camelProbs = positionProbs[camel];
    
    if (!camelProbs) return 0;
    
    const ev = 
      (camelProbs['1st'] * ticketValue) +  // Win: get ticket value
      (camelProbs['2nd'] * 1) +            // 2nd place: get 1 EP
      ((camelProbs['3rd'] + camelProbs['4th'] + camelProbs['5th']) * -1); // Lose: -1 EP
    
    return ev;
  }
  
  /**
   * Get recommended betting action based on expected value
   * @param {GameState} gameState
   * @param {Object} availableTickets - { camel: topTicketValue }
   * @returns {Object} { recommendedCamel, expectedValue, reasoning }
   */
  static getRecommendedBet(gameState, availableTickets) {
    let bestCamel = null;
    let bestEV = -Infinity;
    const evByCAmel = {};
    
    for (let camel in availableTickets) {
      const ticketValue = availableTickets[camel];
      const ev = this.calculateBettingTicketEV(gameState, camel, ticketValue);
      evByCAmel[camel] = ev;
      
      if (ev > bestEV) {
        bestEV = ev;
        bestCamel = camel;
      }
    }
    
    // Get win probability for context
    const winProbs = this.calculateLegWinProbabilities(gameState);
    
    return {
      recommendedCamel: bestCamel,
      expectedValue: bestEV,
      allExpectedValues: evByCAmel,
      winProbability: winProbs.probabilities[bestCamel],
      reasoning: this.generateReasoning(gameState, bestCamel, bestEV, winProbs.probabilities[bestCamel])
    };
  }
  
  /**
   * Generate human-readable reasoning for a recommendation
   * @param {GameState} gameState
   * @param {string} camel
   * @param {number} ev
   * @param {number} winProb
   * @returns {string}
   */
  static generateReasoning(gameState, camel, ev, winProb) {
    const winPercent = (winProb * 100).toFixed(1);
    const evRounded = ev.toFixed(2);
    
    if (ev > 1.5) {
      return `Strong bet! ${camel} has a ${winPercent}% chance to win with an expected value of ${evRounded} EP.`;
    } else if (ev > 0.5) {
      return `Good bet. ${camel} has a ${winPercent}% chance to win with an expected value of ${evRounded} EP.`;
    } else if (ev > 0) {
      return `Slight edge. ${camel} has a ${winPercent}% chance to win with an expected value of ${evRounded} EP.`;
    } else {
      return `Not recommended. ${camel} only has a ${winPercent}% win chance with negative expected value (${evRounded} EP).`;
    }
  }
  
  /**
   * Calculate expected value of taking a pyramid ticket
   * @param {GameState} gameState
   * @returns {number} Expected value (always 1 EP + potential randomness value)
   */
  static calculatePyramidTicketEV(gameState) {
    // Taking pyramid ticket gives you:
    // 1. Guaranteed 1 EP
    // 2. You get to see what happens (information value)
    // 3. You advance the game state
    
    // For now, return base value of 1 EP
    // In future, could add value for "controlling tempo" or "gaining information"
    return 1.0;
  }
  
  /**
   * Format probabilities for display
   * @param {Object} probabilities - { camel: probability }
   * @returns {Array} Sorted array of { camel, probability, percentage }
   */
  static formatProbabilities(probabilities) {
    const formatted = [];
    
    for (let camel in probabilities) {
      formatted.push({
        camel,
        probability: probabilities[camel],
        percentage: (probabilities[camel] * 100).toFixed(1) + '%'
      });
    }
    
    // Sort by probability descending
    formatted.sort((a, b) => b.probability - a.probability);
    
    return formatted;
  }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ProbabilityCalculator;
}
