// Custom Unit Test Suite for SerenePrep AI Wellness Engine
// Run with: node src/utils/runTests.js

import { analyzeJournalEntry } from './aiEngine.js';

let testsPassed = 0;
let testsFailed = 0;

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
console.log("RUNNING UNIT TESTS FOR AI JOURNAL ENGINE");
console.log("==========================================");

// Test Case 1: Empty or blank inputs
try {
  const resEmpty = analyzeJournalEntry("");
  assert(resEmpty.sentiment === 'Neutral', "Empty string yields Neutral sentiment");
  assert(resEmpty.emotions.length === 0, "Empty string yields 0 detected emotions");
  assert(resEmpty.triggers.length === 0, "Empty string yields 0 detected triggers");
  assert(resEmpty.insights.length > 0, "Empty string returns onboarding fallback insight");
} catch (e) {
  assert(false, `Test Case 1 threw error: ${e.message}`);
}

// Test Case 2: Highly positive sentiment
try {
  const text = "Had a great and confident study session. Woke up feeling happy and solved all physics math problems. Feeling very focused today.";
  const res = analyzeJournalEntry(text);
  assert(res.sentiment === 'Positive', "Positive text yields Positive sentiment");
  assert(res.score > 0.3, `Positive text score is positive (${res.score})`);
  assert(res.emotions.some(e => e.emotion === 'Confidence'), "Confidence emotion detected");
  assert(res.emotions.some(e => e.emotion === 'Motivation'), "Motivation emotion detected");
} catch (e) {
  assert(false, `Test Case 2 threw error: ${e.message}`);
}

// Test Case 3: Highly negative / anxious text with exam triggers
try {
  const text = "I am so anxious about my NEET mock test scores. I feel like I am failing the portion. My parents have high expectations and I cannot sleep at night. Backlog is huge.";
  const res = analyzeJournalEntry(text);
  assert(res.sentiment === 'Negative', "Negative/Anxious text yields Negative sentiment");
  assert(res.score < -0.3, `Negative text score is negative (${res.score})`);
  assert(res.emotions.some(e => e.emotion === 'Anxiety'), "Anxiety emotion detected");
  assert(res.emotions.some(e => e.emotion === 'Fatigue'), "Fatigue/Insomnia emotion detected");
  assert(res.triggers.includes('Mock Test Scores'), "Mock Test Scores trigger detected");
  assert(res.triggers.includes('Parental & Social Pressure'), "Parental Expectation trigger detected");
  assert(res.triggers.includes('Syllabus Backlog'), "Syllabus Backlog trigger detected");
  assert(res.triggers.includes('Sleep Deprivation'), "Sleep Deprivation trigger detected");
} catch (e) {
  assert(false, `Test Case 3 threw error: ${e.message}`);
}

// Test Case 4: Overloaded / Mixed content
try {
  const text = "Syllabus backlog is huge, but I solved organic chemistry tests today and felt good progress.";
  const res = analyzeJournalEntry(text);
  // Mixed keywords: backlog, huge (neg) vs solved, good progress (pos)
  assert(res.triggers.includes('Syllabus Backlog'), "Syllabus backlog trigger detected in mixed text");
  assert(res.emotions.some(e => e.emotion === 'Overwhelmed'), "Overwhelmed emotion detected");
} catch (e) {
  assert(false, `Test Case 4 threw error: ${e.message}`);
}

// Test Case 5: Keyword edge cases (case insensitivity)
try {
  const text = "MOCK TEST AND BACKLOG AND PARENTS";
  const res = analyzeJournalEntry(text);
  assert(res.triggers.includes('Mock Test Scores'), "Case-insensitive match for Mock Test Scores");
  assert(res.triggers.includes('Syllabus Backlog'), "Case-insensitive match for Syllabus Backlog");
  assert(res.triggers.includes('Parental & Social Pressure'), "Case-insensitive match for Parental Expectations");
} catch (e) {
  assert(false, `Test Case 5 threw error: ${e.message}`);
}

console.log("==========================================");
console.log(`TEST RUN SUMMARY: Passed: ${testsPassed} | Failed: ${testsFailed}`);
console.log("==========================================");

if (testsFailed > 0) {
  process.exit(1);
} else {
  console.log("\x1b[32mAll core AI diagnostic unit tests passed successfully!\x1b[0m");
  process.exit(0);
}
