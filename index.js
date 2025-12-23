/**
 * index.js
 * Main entry point for the Camel Up calculator engine
 * Import everything from this file for easier usage
 */

const GameState = require('./GameState.js');
const CamelSimulator = require('./CamelSimulator.js');
const ProbabilityCalculator = require('./ProbabilityCalculator.js');

// Export all classes
module.exports = {
  GameState,
  CamelSimulator,
  ProbabilityCalculator
};

// Also support named exports for ES6 modules
if (typeof exports !== 'undefined') {
  exports.GameState = GameState;
  exports.CamelSimulator = CamelSimulator;
  exports.ProbabilityCalculator = ProbabilityCalculator;
}
