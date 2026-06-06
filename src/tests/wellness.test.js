/**
 * @file wellness.test.js
 * @description Unit tests for the wellness index score calculator rules.
 */

/**
 * Local implementation of wellness index score calculation logic to verify the mathematical formula.
 * @param {Array} logs - List of daily logs.
 * @returns {number} Wellness score index (0-100).
 */
function calculateWellnessScore(logs) {
  if (logs.length === 0) return 70;

  const recent = logs.slice(0, 7);
  let totalScore = 0;

  recent.forEach(log => {
    // Mood contribution: scale 1-5 to 0-100
    const moodVal = log.mood * 20;

    // Stress contribution: inverse mapping (lower stress is better)
    const stressVal = (10 - log.stress) * 10;

    // Sleep contribution: optimal is 7-8 hours
    let sleepVal = 100;
    if (log.sleepHours < 6) sleepVal = 50 + (log.sleepHours * 8);
    else if (log.sleepHours > 9) sleepVal = 80;

    // Study consistency: optimal is 6-9 hours
    let studyVal = 100;
    if (log.studyHours > 12) studyVal = 60; // Overstudy penalty
    else if (log.studyHours < 4) studyVal = 60; // Understudy penalty

    const dayScore = (moodVal * 0.35) + (stressVal * 0.35) + (sleepVal * 0.15) + (studyVal * 0.15);
    totalScore += dayScore;
  });

  return Math.round(totalScore / recent.length);
}

/**
 * Runs assertions for the Wellness Index Score logic.
 * @param {function} assert - Assertion helper function.
 */
export function runWellnessTests(assert) {
  // Test Case 1: Empty state fallback
  assert(calculateWellnessScore([]) === 70, "Wellness: Empty logs returns default score 70");

  // Test Case 2: Optimal student stats (Great mood, low stress, 8h study, 8h sleep)
  const optimalLogs = [
    { mood: 5, stress: 2, sleepHours: 8, studyHours: 8 }
  ];
  // moodVal = 100 * 0.35 = 35
  // stressVal = 80 * 0.35 = 28
  // sleepVal = 100 * 0.15 = 15
  // studyVal = 100 * 0.15 = 15
  // Total = 35 + 28 + 15 + 15 = 93
  assert(calculateWellnessScore(optimalLogs) === 93, "Wellness: Optimal stats yields score of 93");

  // Test Case 3: Overstudy penalty validation
  const overstudyLogs = [
    { mood: 4, stress: 6, sleepHours: 5, studyHours: 14 } // 14 hours study (penalty)
  ];
  // moodVal = 80 * 0.35 = 28
  // stressVal = 40 * 0.35 = 14
  // sleepVal = (50 + 40) = 90 * 0.15 = 13.5
  // studyVal = 60 * 0.15 = 9
  // Total = 28 + 14 + 13.5 + 9 = 64.5 -> round to 65
  assert(calculateWellnessScore(overstudyLogs) === 65, "Wellness: Overstudy and low sleep penalized correctly");
}
