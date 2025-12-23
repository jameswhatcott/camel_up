/**
 * CamelSimulator.js
 * Handles camel movement logic and game simulation
 */

class CamelSimulator {
  /**
   * Move a camel based on a die roll
   * @param {GameState} gameState - Current game state (will be modified)
   * @param {string} camel - Color of camel to move
   * @param {number} dieValue - Number rolled (1, 2, or 3)
   * @returns {GameState} The modified game state
   */
  static moveCamel(gameState, camel, dieValue) {
    const isCrazyCamel = gameState.crazyCamels.includes(camel);
    
    if (isCrazyCamel) {
      return this.moveCrazyCamel(gameState, camel, dieValue);
    } else {
      return this.moveRacingCamel(gameState, camel, dieValue);
    }
  }
  
  /**
   * Move a racing camel (clockwise, carries camels on top)
   * @param {GameState} gameState
   * @param {string} camel
   * @param {number} dieValue
   * @returns {GameState}
   */
  static moveRacingCamel(gameState, camel, dieValue) {
    const { position: currentPos, stackLevel } = gameState.getCamelPosition(camel);
    
    // Get all camels at this position
    const stack = gameState.getCamelsAtPosition(currentPos);
    
    // Take this camel and all camels on top of it
    const camelsToMove = stack.slice(stackLevel);
    
    // Remove these camels from current position
    gameState.positions[currentPos] = stack.slice(0, stackLevel);
    if (gameState.positions[currentPos].length === 0) {
      delete gameState.positions[currentPos];
    }
    
    // Calculate new position
    let newPos = currentPos + dieValue;
    
    // Check for spectator tile at landing position
    const spectatorTile = gameState.spectatorTiles[newPos];
    if (spectatorTile) {
      if (spectatorTile.type === 'cheering') {
        newPos += 1; // Move forward 1 more space
      } else if (spectatorTile.type === 'booing') {
        newPos -= 1; // Move backward 1 space
      }
    }
    
    // Ensure position stays in bounds (1-16)
    // In Camel Up, going past 16 means you're past the finish
    newPos = Math.max(1, Math.min(16, newPos));
    
    // Place camels at new position (on top of any existing stack)
    if (!gameState.positions[newPos]) {
      gameState.positions[newPos] = [];
    }
    gameState.positions[newPos] = [...gameState.positions[newPos], ...camelsToMove];
    
    // Mark die as rolled
    gameState.removeDie(camel);
    
    return gameState;
  }
  
  /**
   * Move a crazy camel (counterclockwise)
   * @param {GameState} gameState
   * @param {string} camel
   * @param {number} dieValue
   * @returns {GameState}
   */
  static moveCrazyCamel(gameState, camel, dieValue) {
    const { position: currentPos, stackLevel } = gameState.getCamelPosition(camel);
    
    // Get all camels at this position
    const stack = gameState.getCamelsAtPosition(currentPos);
    
    // Remove this crazy camel (doesn't carry others)
    const newStack = stack.filter(c => c !== camel);
    if (newStack.length > 0) {
      gameState.positions[currentPos] = newStack;
    } else {
      delete gameState.positions[currentPos];
    }
    
    // Move counterclockwise (subtract)
    let newPos = currentPos - dieValue;
    
    // Check for spectator tile (same logic, but direction is reversed)
    const spectatorTile = gameState.spectatorTiles[newPos];
    if (spectatorTile) {
      if (spectatorTile.type === 'cheering') {
        newPos -= 1; // Continue counterclockwise
      } else if (spectatorTile.type === 'booing') {
        newPos += 1; // Move backward (clockwise)
      }
    }
    
    // Keep in bounds
    newPos = Math.max(1, Math.min(16, newPos));
    
    // Place crazy camel at new position
    if (!gameState.positions[newPos]) {
      gameState.positions[newPos] = [];
    }
    gameState.positions[newPos].push(camel);
    
    return gameState;
  }
  
  /**
   * Simulate a complete sequence of dice rolls
   * @param {GameState} gameState - Starting state (will not be modified)
   * @param {Array} diceSequence - Array of {camel, value} objects
   * @returns {GameState} Final state after all moves
   */
  static simulateSequence(gameState, diceSequence) {
    // Make a copy so we don't modify the original
    let state = gameState.copy();
    
    for (let roll of diceSequence) {
      state = this.moveCamel(state, roll.camel, roll.value);
    }
    
    return state;
  }
  
  /**
   * Check if any camel has crossed the finish line (position >= 16)
   * @param {GameState} gameState
   * @returns {boolean}
   */
  static hasGameEnded(gameState) {
    for (let camel of gameState.racingCamels) {
      const { position } = gameState.getCamelPosition(camel);
      if (position >= 16) {
        return true;
      }
    }
    return false;
  }
  
  /**
   * Get all possible dice outcomes (1, 2, or 3)
   * @returns {Array<number>}
   */
  static getPossibleRolls() {
    return [1, 2, 3];
  }
  
  /**
   * Generate all possible dice sequences for remaining dice
   * @param {Array<string>} remainingDice - Camels whose dice are still in pyramid
   * @returns {Array<Array>} Array of sequences, each sequence is [{camel, value}, ...]
   */
  static generateAllSequences(remainingDice) {
    if (remainingDice.length === 0) {
      return [[]];
    }
    
    const sequences = [];
    const possibleRolls = this.getPossibleRolls();
    
    // Generate permutations of dice order
    const permutations = this.permute(remainingDice);
    
    // For each order, generate all possible roll combinations
    for (let order of permutations) {
      // Generate all combinations of roll values
      const rollCombinations = this.cartesianProduct(
        Array(order.length).fill(possibleRolls)
      );
      
      for (let rolls of rollCombinations) {
        const sequence = order.map((camel, i) => ({
          camel: camel,
          value: rolls[i]
        }));
        sequences.push(sequence);
      }
    }
    
    return sequences;
  }
  
  /**
   * Generate all permutations of an array
   * @param {Array} arr
   * @returns {Array<Array>}
   */
  static permute(arr) {
    if (arr.length <= 1) return [arr];
    
    const result = [];
    for (let i = 0; i < arr.length; i++) {
      const current = arr[i];
      const remaining = arr.slice(0, i).concat(arr.slice(i + 1));
      const remainingPermuted = this.permute(remaining);
      
      for (let perm of remainingPermuted) {
        result.push([current].concat(perm));
      }
    }
    return result;
  }
  
  /**
   * Calculate cartesian product of arrays
   * @param {Array<Array>} arrays
   * @returns {Array<Array>}
   */
  static cartesianProduct(arrays) {
    if (arrays.length === 0) return [[]];
    if (arrays.length === 1) return arrays[0].map(x => [x]);
    
    const [first, ...rest] = arrays;
    const restProduct = this.cartesianProduct(rest);
    
    const result = [];
    for (let item of first) {
      for (let combo of restProduct) {
        result.push([item, ...combo]);
      }
    }
    return result;
  }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CamelSimulator;
}
