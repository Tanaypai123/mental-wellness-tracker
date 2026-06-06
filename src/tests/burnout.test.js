import { determineBurnoutRisk } from '../utils/wellnessEngine.js';

/**
 * Runs assertions for the Burnout risk logic.
 * @param {function} assert - Assertion helper function.
 */
export function runBurnoutTests(assert) {
  // Scenario 1: Stable student profile (low stress, high sleep)
  const stableLogs = [
    { stress: 3, sleepHours: 8 },
    { stress: 4, sleepHours: 7.5 },
    { stress: 2, sleepHours: 7 },
    { stress: 3, sleepHours: 8 }
  ];
  assert(determineBurnoutRisk(stableLogs) === 'Low', "Burnout: Stable student has Low risk");

  // Scenario 2: Moderate risk profile (rising stress)
  const moderateStressLogs = [
    { stress: 8, sleepHours: 7 }, // High stress
    { stress: 8, sleepHours: 7.5 }, // High stress
    { stress: 4, sleepHours: 8 },
    { stress: 3, sleepHours: 8 }
  ];
  assert(determineBurnoutRisk(moderateStressLogs) === 'Moderate', "Burnout: 2 high stress days yields Moderate risk");

  // Scenario 3: Moderate risk profile (poor sleep)
  const moderateSleepLogs = [
    { stress: 4, sleepHours: 5 }, // Poor sleep
    { stress: 3, sleepHours: 4.5 }, // Poor sleep
    { stress: 3, sleepHours: 7 },
    { stress: 2, sleepHours: 8 }
  ];
  assert(determineBurnoutRisk(moderateSleepLogs) === 'Moderate', "Burnout: 2 poor sleep days yields Moderate risk");

  // Scenario 4: High risk profile (exam burnout)
  const highRiskLogs = [
    { stress: 9, sleepHours: 5 },  // High stress, poor sleep
    { stress: 8, sleepHours: 4 },  // High stress, poor sleep
    { stress: 8, sleepHours: 5 },  // High stress, poor sleep
    { stress: 4, sleepHours: 7 }
  ];
  assert(determineBurnoutRisk(highRiskLogs) === 'High', "Burnout: Multiple high stress and poor sleep days yields High risk");

  // Scenario 5: High risk profile (chronic stress)
  const chronicStressLogs = [
    { stress: 8, sleepHours: 7 },
    { stress: 8, sleepHours: 7 },
    { stress: 8, sleepHours: 6.5 },
    { stress: 8, sleepHours: 7 }
  ];
  assert(determineBurnoutRisk(chronicStressLogs) === 'High', "Burnout: 4 high stress days yields High risk");
}

