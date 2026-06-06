/**
 * Pure utility functions for scoring and diagnostic calculations.
 * Decoupled from the UI to facilitate clean modularity and direct unit test validation.
 */

/**
 * Calculates the overall wellness index score (0-100) based on recent check-in logs.
 * Weighs mood, stress, sleep, and study hours.
 * 
 * @param {Array} logs - Array of check-in log objects.
 * @returns {number} Rounded wellness index score.
 */
export function calculateWellnessScore(logs) {
  if (!logs || logs.length === 0) return 70;

  const recent = logs.slice(0, 7);
  let totalScore = 0;

  recent.forEach(log => {
    // Mood contribution: scale 1-5 to 0-100 (weight: 35%)
    const moodVal = log.mood * 20;

    // Stress contribution: inverse mapping (lower stress is better) (weight: 35%)
    const stressVal = (10 - log.stress) * 10;

    // Sleep contribution: optimal is 7-8 hours (weight: 15%)
    let sleepVal = 100;
    if (log.sleepHours < 6) sleepVal = 50 + (log.sleepHours * 8);
    else if (log.sleepHours > 9) sleepVal = 80;

    // Study consistency: optimal is 6-9 hours (weight: 15%)
    let studyVal = 100;
    if (log.studyHours > 12) studyVal = 60; // Overstudy penalty
    else if (log.studyHours < 4) studyVal = 60; // Understudy penalty

    const dayScore = (moodVal * 0.35) + (stressVal * 0.35) + (sleepVal * 0.15) + (studyVal * 0.15);
    totalScore += dayScore;
  });

  return Math.round(totalScore / recent.length);
}

/**
 * Analyzes the recent stress and sleep patterns to determine burnout risk levels.
 * 
 * @param {Array} logs - Array of check-in log objects.
 * @returns {'Low'|'Moderate'|'High'} Burnout risk classification.
 */
export function determineBurnoutRisk(logs) {
  if (!logs || logs.length === 0) return 'Low';

  const recent = logs.slice(0, 7);
  const highStressDays = recent.filter(l => l.stress >= 7.5).length;
  const poorSleepDays = recent.filter(l => l.sleepHours < 5.5).length;

  if (highStressDays >= 4 || (highStressDays >= 2 && poorSleepDays >= 3)) {
    return 'High';
  } else if (highStressDays >= 2 || poorSleepDays >= 2) {
    return 'Moderate';
  }
  return 'Low';
}

/**
 * Computes average sleep and study trends to estimate cognitive focus readiness.
 * 
 * @param {Array} logs - Array of check-in log objects.
 * @returns {string} Focus readiness description.
 */
export function calculateFocusReadiness(logs) {
  if (!logs || logs.length === 0) return 'Good';

  const recent = logs.slice(0, 7);
  const avgSleep = recent.reduce((sum, l) => sum + l.sleepHours, 0) / recent.length;
  const avgStudy = recent.reduce((sum, l) => sum + l.studyHours, 0) / recent.length;

  if (avgSleep < 5.5) return 'Impaired (Fatigue)';
  if (avgStudy > 10.5) return 'Fatigued (Overstudy)';
  if (avgSleep < 6.5) return 'Moderate';
  return 'Optimal';
}

/**
 * Calculates emotional stability based on recent mood swings or variance.
 * 
 * @param {Array} logs - Array of check-in log objects.
 * @returns {'Highly Stable'|'Moderate'|'Fluctuating'} Stability rating.
 */
export function calculateEmotionalStability(logs) {
  if (!logs || logs.length === 0 || logs.length < 2) return 'Highly Stable';

  const recent = logs.slice(0, 7);
  const moodValues = recent.map(l => l.mood);
  const moodVariance = Math.max(...moodValues) - Math.min(...moodValues);

  if (moodVariance >= 3) return 'Fluctuating';
  if (moodVariance >= 2) return 'Moderate';
  return 'Highly Stable';
}

/**
 * Maps and extracts trigger metrics to identify the most common stress sources.
 * 
 * @param {Array} logs - Array of check-in log objects.
 * @returns {Array<{name: string, count: number}>} Sorted list of trigger occurrences.
 */
export function getCommonTriggers(logs) {
  if (!logs) return [];
  
  const triggerMap = {};
  logs.forEach(log => {
    if (log.analysis && log.analysis.triggers) {
      log.analysis.triggers.forEach(t => {
        triggerMap[t] = (triggerMap[t] || 0) + 1;
      });
    }
  });

  return Object.entries(triggerMap)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}
