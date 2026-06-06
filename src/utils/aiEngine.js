// Local AI Sentiment, Emotion and Stress Trigger Analysis Engine
// Optimized for competitive exam students (JEE, NEET, UPSC, Board Exams, etc.)

const SENTIMENT_KEYWORDS = {
  positive: [
    'happy', 'confident', 'good', 'great', 'better', 'solved', 'clear', 'understood',
    'proud', 'motivated', 'optimistic', 'calm', 'peaceful', 'focused', 'achievement',
    'progress', 'cracked', 'improvement', 'hopeful', 'blessed', 'energized', 'success'
  ],
  negative: [
    'stressed', 'anxious', 'worried', 'scared', 'fail', 'failing', 'depressed', 'sad',
    'tired', 'exhausted', 'headache', 'confused', 'backlog', 'overwhelmed', 'crying',
    'hopeless', 'ruined', 'hard', 'difficult', 'struggling', 'panicking', 'pressure',
    'expectation', 'disappointed', 'low', 'bad', 'sleepless', 'unable', 'forgot', 'stuck'
  ]
};

const EMOTION_PATTERNS = {
  Anxiety: [
    /anxious/i, /worry/i, /scared/i, /fear/i, /panic/i, /nervous/i, /heart.*racing/i,
    /exam.*scared/i, /what if/i, /dread/i, /intense.*pressure/i, /heartbeat/i
  ],
  Fatigue: [
    /tired/i, /exhausted/i, /sleepy/i, /drain/i, /fatigue/i, /no.*energy/i, /sleepless/i,
    /burnout/i, /heavy.*head/i, /need.*sleep/i, /insomnia/i, /yarn/i, /sluggish/i,
    /cannot.*sleep/i, /can't.*sleep/i
  ],
  Motivation: [
    /motivated/i, /determined/i, /focused/i, /eager/i, /push/i, /ready/i, /crack/i,
    /achieve/i, /clear.*exam/i, /give.*my.*best/i, /excited/i, /will do it/i, /study.*hard/i
  ],
  Overwhelmed: [
    /backlog/i, /too.*much/i, /cannot.*cope/i, /drowning/i, /clueless/i, /lost/i, /stuck/i,
    /so.*many.*chapters/i, /syllab.*huge/i, /no.*time/i, /losing.*control/i, /cannot.*finish/i
  ],
  Confidence: [
    /confident/i, /got.*this/i, /proud/i, /solved/i, /understood/i, /mock.*went.*well/i,
    /scoring.*high/i, /easy/i, /conquered/i, /mastered/i, /improvement/i, /happy.*with.*progress/i
  ],
  Sadness: [
    /sad/i, /depressed/i, /crying/i, /weep/i, /feel.*down/i, /hopeless/i, /give.*up/i,
    /worthless/i, /disappointed/i, /failed/i, /low.*score/i, /empty/i, /lonely/i
  ]
};

const TRIGGER_PATTERNS = {
  'Mock Test Scores': [
    /mock/i, /test/i, /score/i, /marks/i, /rank/i, /percentile/i, /negative.*marking/i,
    /paper/i, /result/i, /cutoff/i
  ],
  'Syllabus Backlog': [
    /backlog/i, /pending/i, /chapters/i, /syllabus/i, /portion/i, /organic/i, /physics/i,
    /math/i, /revision/i, /behind/i, /unfinished/i
  ],
  'Parental & Social Pressure': [
    /parent/i, /mom/i, /dad/i, /father/i, /mother/i, /expect/i, /relative/i, /society/i,
    /disappoint/i, /peer/i, /friend.*scoring/i, /comparison/i, /family/i
  ],
  'Sleep Deprivation': [
    /sleep/i, /night/i, /insomnia/i, /woke.*up/i, /bed/i, /hours/i, /restless/i, /dream/i,
    /late.*night/i
  ],
  'Time Management': [
    /schedule/i, /time/i, /timetable/i, /hours/i, /waste/i, /procrastinat/i, /distracted/i,
    /phone/i, /instagram/i, /social.*media/i, /back.*to.*back/i
  ]
};

export function analyzeJournalEntry(text) {
  if (!text || text.trim().length === 0) {
    return {
      sentiment: 'Neutral',
      score: 0,
      emotions: [],
      triggers: [],
      insights: ["Expressing your thoughts in a journal is a great first step. Write a few sentences about your day to receive personalized wellness insights."]
    };
  }

  const cleanText = text.toLowerCase();
  
  // 1. Sentiment Score calculation
  let posCount = 0;
  let negCount = 0;

  SENTIMENT_KEYWORDS.positive.forEach(word => {
    const regex = new RegExp(`\\b${word}\\b`, 'g');
    const matches = cleanText.match(regex);
    if (matches) posCount += matches.length;
  });

  SENTIMENT_KEYWORDS.negative.forEach(word => {
    const regex = new RegExp(`\\b${word}\\b`, 'g');
    const matches = cleanText.match(regex);
    if (matches) negCount += matches.length;
  });

  let score = 0;
  const totalKeywords = posCount + negCount;
  if (totalKeywords > 0) {
    score = (posCount - negCount) / totalKeywords;
  }

  let sentiment = 'Neutral';
  if (score > 0.15) sentiment = 'Positive';
  else if (score < -0.15) sentiment = 'Negative';

  // 2. Emotion Detection
  const emotions = [];
  Object.entries(EMOTION_PATTERNS).forEach(([emotion, patterns]) => {
    let matchCount = 0;
    patterns.forEach(pattern => {
      if (pattern.test(cleanText)) {
        matchCount++;
      }
    });
    if (matchCount > 0) {
      emotions.push({ emotion, intensity: Math.min(matchCount * 30 + 10, 100) });
    }
  });
  
  // Sort emotions by intensity
  emotions.sort((a, b) => b.intensity - a.intensity);

  // 3. Stress Trigger Detection
  const triggers = [];
  Object.entries(TRIGGER_PATTERNS).forEach(([trigger, patterns]) => {
    let matchCount = 0;
    patterns.forEach(pattern => {
      if (pattern.test(cleanText)) {
        matchCount++;
      }
    });
    if (matchCount > 0) {
      triggers.push(trigger);
    }
  });

  // 4. Generate Insights
  const insights = [];

  if (triggers.includes('Mock Test Scores')) {
    insights.push("Mock tests are diagnostic tools to find weak areas, not predictive of your final score. Shift your focus from the marks to errors analysis.");
  }
  if (triggers.includes('Syllabus Backlog')) {
    insights.push("Backlogs are normal. Avoid starting new books. Instead, prioritize high-weightage topics and schedule 1 hour daily specifically for backlog clearance.");
  }
  if (triggers.includes('Parental & Social Pressure')) {
    insights.push("Your family wants you to succeed, but they may not realize how they communicate it. Try to have a calm, brief talk with them, or write down your feelings.");
  }
  if (triggers.includes('Sleep Deprivation')) {
    insights.push("Sleep is essential for long-term memory consolidation. Reducing sleep below 6 hours severely limits recall and focus during study sessions.");
  }
  if (triggers.includes('Time Management')) {
    insights.push("Avoid multi-tasking or over-planning. Set just three 'micro-tasks' for today, use the Pomodoro technique (25 min study, 5 min break) and put your phone in another room.");
  }

  // General fallback insights based on sentiment & emotions
  if (sentiment === 'Negative') {
    if (emotions.some(e => e.emotion === 'Fatigue')) {
      insights.push("You are showing signs of heavy physical or mental exhaustion. Take a guilt-free 2-hour study break right now, step outside, or sleep.");
    }
    if (emotions.some(e => e.emotion === 'Anxiety')) {
      insights.push("Try the 4-7-8 breathing exercise in our assistant tab to immediately calm your sympathetic nervous system and reduce heart palpitations.");
    }
    if (insights.length === 0) {
      insights.push("Exam prep is a marathon, not a sprint. It's okay to have tough days. Be kind to yourself today and lower your study targets slightly.");
    }
  } else if (sentiment === 'Positive') {
    insights.push("Excellent energy! Capitalize on this positive momentum today, but make sure to wind down properly tonight to sustain it tomorrow.");
  } else {
    if (insights.length === 0) {
      insights.push("Journaling helps declutter the mind. Continue tracking your daily thoughts to map out your emotional journey during this exam season.");
    }
  }

  return {
    sentiment,
    score: Math.round(score * 100) / 100,
    emotions,
    triggers,
    insights
  };
}
