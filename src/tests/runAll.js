/**
 * @file runAll.js
 * @description Consolidated test runner executing all unit test suites for SerenePrep AI.
 */

import { runAiEngineTests } from './aiEngine.test.js';
import { runBurnoutTests } from './burnout.test.js';
import { runWellnessTests } from './wellness.test.js';

let testsPassed = 0;
let testsFailed = 0;

/**
 * Asserts a condition and records the result.
 * @param {boolean} condition - Boolean check.
 * @param {string} message - Pass/fail statement.
 */
function assert(condition, message) {
  if (condition) {
    testsPassed++;
    console.log(`\x1b[32m[PASS]\x1b[0m ${message}`);
  } else {
    testsFailed++;
    console.error(`\x1b[31m[FAIL]\x1b[0m ${message}`);
  }
}

console.log("==========================================");
console.log("  SERENEPREP AI CONSOLIDATED TEST RUNNER  ");
console.log("==========================================");

// Run the individual test suites
runAiEngineTests(assert);
runBurnoutTests(assert);
runWellnessTests(assert);

console.log("==========================================");
console.log(`TEST RUN SUMMARY: Passed: ${testsPassed} | Failed: ${testsFailed}`);
console.log("==========================================");

if (testsFailed > 0) {
  console.error("\x1b[31mSome unit tests failed. Check output diagnostics above.\x1b[0m");
  process.exit(1);
} else {
  console.log("\x1b[32mAll core unit test suites executed successfully!\x1b[0m");
  process.exit(0);
}
