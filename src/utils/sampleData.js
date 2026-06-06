// Realistic 7-day sample data for competitive exam preparation wellness tracking

export const SAMPLE_LOGS = [
  {
    id: 'sample-1',
    date: '2026-05-31',
    mood: 3, // Okay
    stress: 6,
    energy: 3,
    sleepHours: 6,
    studyHours: 9,
    journalText: "Felt okay today. Physics test was tough but I managed to solve some problems. Still have a backlog in organic chemistry which is stressing me out a bit.",
    analysis: {
      sentiment: 'Neutral',
      score: 0,
      emotions: [
        { emotion: 'Overwhelmed', intensity: 40 },
        { emotion: 'Fatigue', intensity: 30 }
      ],
      triggers: ['Syllabus Backlog'],
      insights: ["Backlogs are normal. Avoid starting new books. Instead, prioritize high-weightage topics and schedule 1 hour daily specifically for backlog clearance."]
    }
  },
  {
    id: 'sample-2',
    date: '2026-06-01',
    mood: 2, // Anxious
    stress: 8,
    energy: 2,
    sleepHours: 5,
    studyHours: 10,
    journalText: "Very anxious about the mock test tomorrow. Couldn't sleep well because I kept thinking about my ranking. Parents asked how my syllabus is progressing and I felt pressured.",
    analysis: {
      sentiment: 'Negative',
      score: -0.4,
      emotions: [
        { emotion: 'Anxiety', intensity: 70 },
        { emotion: 'Fatigue', intensity: 40 }
      ],
      triggers: ['Mock Test Scores', 'Parental & Social Pressure', 'Sleep Deprivation'],
      insights: [
        "Mock tests are diagnostic tools to find weak areas, not predictive of your final score.",
        "Your family wants you to succeed, but they may not realize how they communicate it.",
        "Sleep is essential for long-term memory consolidation."
      ]
    }
  },
  {
    id: 'sample-3',
    date: '2026-06-02',
    mood: 1, // Awful
    stress: 9.5,
    energy: 1,
    sleepHours: 4,
    studyHours: 11,
    journalText: "Mock test score was awful. I got very low marks. Feeling totally burned out, exhausted and crying in my room. I feel like I'm failing and won't clear the exam.",
    analysis: {
      sentiment: 'Negative',
      score: -0.8,
      emotions: [
        { emotion: 'Sadness', intensity: 90 },
        { emotion: 'Fatigue', intensity: 80 },
        { emotion: 'Overwhelmed', intensity: 85 }
      ],
      triggers: ['Mock Test Scores', 'Sleep Deprivation'],
      insights: [
        "You are showing signs of heavy physical or mental exhaustion. Take a guilt-free 2-hour study break right now.",
        "Try the 4-7-8 breathing exercise in our assistant tab to immediately calm your sympathetic nervous system."
      ]
    }
  },
  {
    id: 'sample-4',
    date: '2026-06-03',
    mood: 3, // Okay
    stress: 5,
    energy: 3,
    sleepHours: 7.5,
    studyHours: 6,
    journalText: "Decided to sleep more and took a study break in the afternoon. Felt much better. Had a quick chat with my chemistry teacher. I am slowly revising chapters and managing time.",
    analysis: {
      sentiment: 'Positive',
      score: 0.35,
      emotions: [
        { emotion: 'Motivation', intensity: 50 },
        { emotion: 'Confidence', intensity: 40 }
      ],
      triggers: ['Time Management'],
      insights: ["Avoid multi-tasking. Set just three 'micro-tasks' for today, use the Pomodoro technique."]
    }
  },
  {
    id: 'sample-5',
    date: '2026-06-04',
    mood: 4, // Good
    stress: 4,
    energy: 4,
    sleepHours: 7,
    studyHours: 8,
    journalText: "Physics concepts are finally starting to make sense. Completed two pending chapters of modern physics. I feel much more confident today and study schedule was clean.",
    analysis: {
      sentiment: 'Positive',
      score: 0.6,
      emotions: [
        { emotion: 'Confidence', intensity: 70 },
        { emotion: 'Motivation', intensity: 60 }
      ],
      triggers: ['Syllabus Backlog'],
      insights: ["Excellent energy! Capitalize on this positive momentum today, but make sure to wind down properly tonight."]
    }
  },
  {
    id: 'sample-6',
    date: '2026-06-05',
    mood: 5, // Great
    stress: 3,
    energy: 5,
    sleepHours: 8,
    studyHours: 8.5,
    journalText: "Had a great study session. Solved 30 physics numericals easily without looking at answers. Woke up feeling fully refreshed. Proud of my progress today!",
    analysis: {
      sentiment: 'Positive',
      score: 0.8,
      emotions: [
        { emotion: 'Pride', intensity: 80 },
        { emotion: 'Confidence', intensity: 80 },
        { emotion: 'Motivation', intensity: 75 }
      ],
      triggers: ['Sleep Deprivation'],
      insights: ["Excellent energy! Capitalize on this positive momentum today."]
    }
  }
];
