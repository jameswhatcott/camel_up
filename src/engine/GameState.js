/**
 * GameState.js
 * Manages the current state of a Camel Up game
 */

class GameState {
  constructor() {
    // Racing camels (the 5 regular camels that move clockwise)
    this.racingCamels = ['white', 'yellow', 'green', 'orange', 'blue'];
    
    // Crazy camels (move counterclockwise)
    this.crazyCamels = ['black', 'white_crazy'];
    
    // Track positions: { position: [camels] }
    // position is 1-16, array is the stack (first = bottom)
    this.positions = {};
    
    // Initialize all racing camels at position 1
    this.positions[1] = [...this.racingCamels];
    
    // Dice remaining in pyramid (colors that haven't been rolled this leg)
    this.diceInPyramid = new Set(this.racingCamels);
    
    // Spectator tiles: { position: { type: 'cheering'|'booing', owner: 'player1' } }
    this.spectatorTiles = {};
    
    // Crazy camel positions (they start at specific spaces)
    this.positions[16] = ['black'];      // Black starts at space 16
    this.positions[15] = ['white_crazy']; // White crazy starts at space 15
  }
  
  /**
   * Get the position and stack level of a specific camel
   * @param {string} camel - Color of the camel
   * @returns {Object} { position, stackLevel } where stackLevel 0 = bottom
   */
  getCamelPosition(camel) {
    for (let position in this.positions) {
      const stack = this.positions[position];
      const stackLevel = stack.indexOf(camel);
      if (stackLevel !== -1) {
        return { 
          position: parseInt(position), 
          stackLevel 
        };
      }
    }
    return { position: 0, stackLevel: 0 }; // Not found
  }
  
  /**
   * Get all camels at a specific position
   * @param {number} position - The space number
   * @returns {Array} Array of camel colors (bottom to top)
   */
  getCamelsAtPosition(position) {
    return this.positions[position] || [];
  }
  
  /**
   * Get which dice are still in the pyramid
   * @returns {Array} Array of camel colors
   */
  getRemainingDice() {
    return Array.from(this.diceInPyramid);
  }
  
  /**
   * Check if a specific die is still in the pyramid
   * @param {string} camel - Color of the camel
   * @returns {boolean}
   */
  isDieInPyramid(camel) {
    return this.diceInPyramid.has(camel);
  }
  
  /**
   * Remove a die from the pyramid (it's been rolled)
   * @param {string} camel - Color of the camel
   */
  removeDie(camel) {
    this.diceInPyramid.delete(camel);
  }
  
  /**
   * Reset the pyramid for a new leg (all dice back in)
   */
  resetLeg() {
    this.diceInPyramid = new Set(this.racingCamels);
  }
  
  /**
   * Check if the leg is complete (all dice have been rolled)
   * @returns {boolean}
   */
  isLegComplete() {
    return this.diceInPyramid.size === 0;
  }
  
  /**
   * Get the leading camel (furthest ahead, top of stack if tied)
   * @returns {string} Color of the leading camel
   */
  getLeader() {
    let maxPosition = 0;
    let leader = null;
    
    for (let position in this.positions) {
      const pos = parseInt(position);
      const stack = this.positions[position];
      
      // Only consider racing camels (not crazy camels)
      const racingCamelsInStack = stack.filter(c => this.racingCamels.includes(c));
      
      if (racingCamelsInStack.length > 0 && pos > maxPosition) {
        maxPosition = pos;
        // Leader is the top racing camel at this position
        leader = racingCamelsInStack[racingCamelsInStack.length - 1];
      } else if (racingCamelsInStack.length > 0 && pos === maxPosition) {
        // Same position - take the top one
        const topCamel = racingCamelsInStack[racingCamelsInStack.length - 1];
        leader = topCamel;
      }
    }
    
    return leader;
  }
  
  /**
   * Get ranking of all racing camels (1st to 5th)
   * @returns {Array} Array of camel colors in order (1st place first)
   */
  getRanking() {
    const ranking = [];
    
    // Create array of {camel, position, stackLevel}
    const camelData = this.racingCamels.map(camel => {
      const pos = this.getCamelPosition(camel);
      return {
        camel,
        position: pos.position,
        stackLevel: pos.stackLevel
      };
    });
    
    // Sort: highest position first, then highest stack level
    camelData.sort((a, b) => {
      if (b.position !== a.position) {
        return b.position - a.position;
      }
      return b.stackLevel - a.stackLevel;
    });
    
    return camelData.map(cd => cd.camel);
  }
  
  /**
   * Add a spectator tile to the board
   * @param {number} position - Space number
   * @param {string} type - 'cheering' or 'booing'
   * @param {string} owner - Player name/id
   */
  addSpectatorTile(position, type, owner) {
    this.spectatorTiles[position] = { type, owner };
  }
  
  /**
   * Remove a spectator tile from the board
   * @param {number} position - Space number
   */
  removeSpectatorTile(position) {
    delete this.spectatorTiles[position];
  }
  
  /**
   * Create a deep copy of this game state
   * @returns {GameState} New independent copy
   */
  copy() {
    const newState = new GameState();
    
    // Deep copy positions
    newState.positions = {};
    for (let pos in this.positions) {
      newState.positions[pos] = [...this.positions[pos]];
    }
    
    // Copy dice in pyramid
    newState.diceInPyramid = new Set(this.diceInPyramid);
    
    // Copy spectator tiles
    newState.spectatorTiles = {};
    for (let pos in this.spectatorTiles) {
      newState.spectatorTiles[pos] = { ...this.spectatorTiles[pos] };
    }
    
    return newState;
  }
  
  /**
   * Get a simple string representation of the board state
   * @returns {string}
   */
  toString() {
    let result = 'Current Board State:\n';
    
    // Show positions from 16 down to 1
    for (let i = 16; i >= 1; i--) {
      const camels = this.positions[i];
      if (camels && camels.length > 0) {
        const spectator = this.spectatorTiles[i];
        const specIcon = spectator ? (spectator.type === 'cheering' ? '📣' : '🚫') : '';
        result += `Space ${i.toString().padStart(2)}: ${camels.join('>')} ${specIcon}\n`;
      }
    }
    
    result += `\nDice in pyramid: ${Array.from(this.diceInPyramid).join(', ')}\n`;
    result += `Leader: ${this.getLeader()}\n`;
    
    return result;
  }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = GameState;
}
