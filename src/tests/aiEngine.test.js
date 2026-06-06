/**
 * @file aiEngine.test.js
 * @description Unit tests for the local AI sentiment, emotion, and trigger analysis engine.
 */

import { analyzeJournalEntry } from '../utils/aiEngine.js';

/**
 * Runs assertions for the AI Journal Engine.
 * @param {function} assert - Assertion helper function.
 */
export function runAiEngineTests(assert) {
  // Test Case 1: Empty or blank inputs
  try {
    const resEmpty = analyzeJournalEntry("");
    assert(resEmpty.sentiment === 'Neutral', "AI Engine: Empty string yields Neutral sentiment");
    assert(resEmpty.emotions.length === 0, "AI Engine: Empty string yields 0 detected emotions");
    assert(resEmpty.triggers.length === 0, "AI Engine: Empty string yields 0 detected triggers");
    assert(resEmpty.insights.length > 0, "AI Engine: Empty string returns onboarding fallback insight");
  } catch (e) {
    assert(false, `AI Engine Test Case 1 failed: ${e.message}`);
  }

  // Test Case 2: Highly positive sentiment
  try {
    const text = "Had a great and confident study session. Woke up feeling happy and solved all physics math problems. Feeling very focused today.";
    const res = analyzeJournalEntry(text);
    assert(res.sentiment === 'Positive', "AI Engine: Positive text yields Positive sentiment");
    assert(res.score > 0.3, `AI Engine: Positive text score is positive (${res.score})`);
    assert(res.emotions.some(e => e.emotion === 'Confidence'), "AI Engine: Confidence emotion detected");
    assert(res.emotions.some(e => e.emotion === 'Motivation'), "AI Engine: Motivation emotion detected");
  } catch (e) {
    assert(false, `AI Engine Test Case 2 failed: ${e.message}`);
  }

  // Test Case 3: Highly negative / anxious text with exam triggers
  try {
    const text = "I am so anxious about my NEET mock test scores. I feel like I am failing the portion. My parents have high expectations and I cannot sleep at night. Backlog is huge.";
    const res = analyzeJournalEntry(text);
    assert(res.sentiment === 'Negative', "AI Engine: Negative/Anxious text yields Negative sentiment");
    assert(res.score < -0.3, `AI Engine: Negative text score is negative (${res.score})`);
    assert(res.emotions.some(e => e.emotion === 'Anxiety'), "AI Engine: Anxiety emotion detected");
    assert(res.emotions.some(e => e.emotion === 'Fatigue'), "AI Engine: Fatigue/Insomnia emotion detected");
    assert(res.triggers.includes('Mock Test Scores'), "AI Engine: Mock Test Scores trigger detected");
    assert(res.triggers.includes('Parental & Social Pressure'), "AI Engine: Parental Expectation trigger detected");
    assert(res.triggers.includes('Syllabus Backlog'), "AI Engine: Syllabus Backlog trigger detected");
    assert(res.triggers.includes('Sleep Deprivation'), "AI Engine: Sleep Deprivation trigger detected");
  } catch (e) {
    assert(false, `AI Engine Test Case 3 failed: ${e.message}`);
  }

  // Test Case 4: Overloaded / Mixed content
  try {
    const text = "Syllabus backlog is huge, but I solved organic chemistry tests today and felt good progress.";
    const res = analyzeJournalEntry(text);
    assert(res.triggers.includes('Syllabus Backlog'), "AI Engine: Syllabus backlog trigger detected in mixed text");
    assert(res.emotions.some(e => e.emotion === 'Overwhelmed'), "AI Engine: Overwhelmed emotion detected");
  } catch (e) {
    assert(false, `AI Engine Test Case 4 failed: ${e.message}`);
  }

  // Test Case 5: Case insensitivity
  try {
    const text = "MOCK TEST AND BACKLOG AND PARENTS";
    const res = analyzeJournalEntry(text);
    assert(res.triggers.includes('Mock Test Scores'), "AI Engine: Case-insensitive match for Mock Test Scores");
    assert(res.triggers.includes('Syllabus Backlog'), "AI Engine: Case-insensitive match for Syllabus Backlog");
    assert(res.triggers.includes('Parental & Social Pressure'), "AI Engine: Case-insensitive match for Parental Expectations");
  } catch (e) {
    assert(false, `AI Engine Test Case 5 failed: ${e.message}`);
  }
}
