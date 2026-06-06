import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  Calendar, 
  Brain, 
  Sparkles, 
  BarChart2, 
  AlertOctagon, 
  PhoneCall, 
  Compass, 
  CheckCircle, 
  TrendingUp, 
  Moon, 
  BookOpen, 
  Smile, 
  Frown, 
  Meh, 
  UserPlus, 
  Trash2, 
  Play, 
  Square, 
  ShieldAlert,
  Info
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from './ui/MockRecharts';
import { analyzeJournalEntry } from '../utils/aiEngine';
import { SAMPLE_LOGS } from '../utils/sampleData';
import { sanitizeHTML, validateRange, validateStringLength } from '../utils/security';
import { 
  calculateWellnessScore, 
  determineBurnoutRisk, 
  calculateFocusReadiness, 
  calculateEmotionalStability, 
  getCommonTriggers 
} from '../utils/wellnessEngine';


const MOODS = [
  { val: 1, label: 'Awful', desc: 'Distressed / Sad', emoji: '😭', color: 'text-red-400 border-red-500/30 bg-red-500/5' },
  { val: 2, label: 'Anxious', desc: 'Stressed / Worried', emoji: '😟', color: 'text-amber-400 border-amber-500/30 bg-amber-500/5' },
  { val: 3, label: 'Okay', desc: 'Neutral / Average', emoji: '😐', color: 'text-slate-300 border-slate-500/30 bg-slate-500/5' },
  { val: 4, label: 'Good', desc: 'Focused / Calm', emoji: '🙂', color: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/5' },
  { val: 5, label: 'Great', desc: 'Confident / Happy', emoji: '😄', color: 'text-indigo-400 border-indigo-500/30 bg-indigo-500/5' },
];

const EXAMS = ['JEE Main/Advanced', 'NEET UG', 'UPSC CSE', 'CAT', 'GATE', 'CUET', 'CBSE/ICSE Board Exams', 'Other'];

const AFFIRMATIONS = [
  "A mock test score is just diagnostic data. It shows me what to revise, not my final outcome.",
  "I am preparing with dedication. My worth is not defined by a rank or an exam score.",
  "My mental health is my greatest asset. Taking a rest is part of my study plan.",
  "I can handle difficult physics problems, organic chemistry, or complex equations step by step.",
  "I will focus on the process of learning today, not the anxiety of tomorrow.",
  "One topic at a time. One day at a time. I am making continuous progress.",
  "I am building resilience that will serve me for my entire life, far beyond this exam."
];

const BREATH_TECHNIQUES = {
  '4-7-8': { inhale: 4, hold: 7, exhale: 8, name: '4-7-8 Sleep & Anxiety Relief' },
  'box': { inhale: 4, hold: 4, exhale: 4, name: 'Box Breathing for Intense Focus' },
  'equal': { inhale: 5, hold: 0, exhale: 5, name: 'Equal Breathing for Calm Balance' }
};

export default function Dashboard() {
  // Navigation & Core States
  const [activeTab, setActiveTab] = useState('overview');
  const [logs, setLogs] = useState([]);
  const [userExam, setUserExam] = useState('JEE Main/Advanced');
  const [showSettings, setShowSettings] = useState(false);
  const [toast, setToast] = useState({ show: false, msg: '', type: 'success' });

  // Check-In Form States
  const [formMood, setFormMood] = useState(3);
  const [formStress, setFormStress] = useState(5);
  const [formEnergy, setFormEnergy] = useState(3);
  const [formSleep, setFormSleep] = useState(7);
  const [formStudy, setFormStudy] = useState(8);
  const [formJournal, setFormJournal] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);

  // Breathing Guide States
  const [breathTech, setBreathTech] = useState('4-7-8');
  const [breathState, setBreathState] = useState('Idle'); // Idle, Inhale, Hold, Exhale
  const [breathTimer, setBreathTimer] = useState(0);
  const [isBreathingActive, setIsBreathingActive] = useState(false);

  // Affirmation Index
  const [affirmationIdx, setAffirmationIdx] = useState(0);

  // Custom Mentors States
  const [mentors, setMentors] = useState([]);
  const [newMentorName, setNewMentorName] = useState('');
  const [newMentorPhone, setNewMentorPhone] = useState('');
  const [newMentorRole, setNewMentorRole] = useState('Mentor');

  // Load Initial Data from Local Storage
  useEffect(() => {
    const savedLogs = localStorage.getItem('serene_prep_logs');
    if (savedLogs) {
      setLogs(JSON.parse(savedLogs));
    } else {
      // Seed with sample data if empty
      localStorage.setItem('serene_prep_logs', JSON.stringify(SAMPLE_LOGS));
      setLogs(SAMPLE_LOGS);
    }

    const savedExam = localStorage.getItem('serene_prep_exam');
    if (savedExam) setUserExam(savedExam);

    const savedMentors = localStorage.getItem('serene_prep_mentors');
    if (savedMentors) {
      setMentors(JSON.parse(savedMentors));
    } else {
      const defaultMentors = [
        { id: 'm1', name: 'Dr. Ramesh Kumar (Academic Counselor)', phone: '+91-9876543210', role: 'Counselor' },
        { id: 'm2', name: 'Aman Verma (IIT Senior / Mentor)', phone: '+91-8765432109', role: 'Senior Mentor' }
      ];
      localStorage.setItem('serene_prep_mentors', JSON.stringify(defaultMentors));
      setMentors(defaultMentors);
    }
  }, []);

  /**
   * Helper function to trigger a temporary UI toast message.
   * 
   * @param {string} msg - Message to display.
   * @param {'success'|'error'|'info'} [type='success'] - Style variation of toast.
   */
  const triggerToast = (msg, type = 'success') => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: '', type: 'success' }), 4000);
  };

  /**
   * Handles check-in submission, sanitizing journal input and validating range inputs.
   * Runs local NLP heuristics on sanitized entry content.
   * 
   * @param {React.FormEvent} e - Form event.
   */
  const handleCheckInSubmit = (e) => {
    e.preventDefault();
    
    // Safety check: Validate numeric inputs and sanitize text inputs
    const validatedMood = validateRange(formMood, 1, 5, 3);
    const validatedStress = validateRange(formStress, 1, 10, 5);
    const validatedEnergy = validateRange(formEnergy, 1, 5, 3);
    const validatedSleep = validateRange(formSleep, 0, 24, 7);
    const validatedStudy = validateRange(formStudy, 0, 24, 6);
    const sanitizedJournal = sanitizeHTML(formJournal);

    setIsAnalyzing(true);

    setTimeout(() => {
      const analysis = analyzeJournalEntry(sanitizedJournal);
      
      const newLog = {
        id: 'log_' + Date.now(),
        date: new Date().toISOString().split('T')[0],
        mood: validatedMood,
        stress: validatedStress,
        energy: validatedEnergy,
        sleepHours: validatedSleep,
        studyHours: validatedStudy,
        journalText: sanitizedJournal,
        analysis: analysis
      };

      const updatedLogs = [newLog, ...logs];
      setLogs(updatedLogs);
      localStorage.setItem('serene_prep_logs', JSON.stringify(updatedLogs));

      setAnalysisResult(analysis);
      setIsAnalyzing(false);
      triggerToast("Daily check-in logged and analyzed successfully!");
    }, 1200);
  };

  /**
   * Deletes a journal log entry by ID after user confirmation.
   * 
   * @param {string} id - Unique log identifier.
   */
  const handleDeleteLog = (id) => {
    if (window.confirm("Are you sure you want to delete this log entry?")) {
      const updated = logs.filter(log => log.id !== id);
      setLogs(updated);
      localStorage.setItem('serene_prep_logs', JSON.stringify(updated));
      triggerToast("Entry deleted.", "info");
    }
  };

  /**
   * Permanently clears all journal logs from local storage.
   */
  const handleClearAllLogs = () => {
    if (window.confirm("WARNING: This will permanently delete all your mood journal history. Do you want to proceed?")) {
      setLogs([]);
      localStorage.removeItem('serene_prep_logs');
      triggerToast("All logs cleared.", "info");
    }
  };

  /**
   * Adds a new trusted contact, sanitizing inputs to prevent XSS.
   * 
   * @param {React.FormEvent} e - Form event.
   */
  const handleAddMentor = (e) => {
    e.preventDefault();
    
    // Validate length constraints and clean text content
    const sanitizedName = validateStringLength(sanitizeHTML(newMentorName), 60);
    const sanitizedPhone = validateStringLength(sanitizeHTML(newMentorPhone), 40);
    const sanitizedRole = validateStringLength(sanitizeHTML(newMentorRole), 20) || 'Mentor';

    if (!sanitizedName || !sanitizedPhone) {
      triggerToast("Please fill in both name and phone number with valid values.", "error");
      return;
    }
    const newM = {
      id: 'mentor_' + Date.now(),
      name: sanitizedName,
      phone: sanitizedPhone,
      role: sanitizedRole
    };

    const updated = [...mentors, newM];
    setMentors(updated);
    localStorage.setItem('serene_prep_mentors', JSON.stringify(updated));
    setNewMentorName('');
    setNewMentorPhone('');
    triggerToast("Trusted contact added.");
  };

  /**
   * Deletes a trusted contact from local storage.
   * 
   * @param {string} id - Unique contact ID.
   */
  const handleDeleteMentor = (id) => {
    const updated = mentors.filter(m => m.id !== id);
    setMentors(updated);
    localStorage.setItem('serene_prep_mentors', JSON.stringify(updated));
    triggerToast("Contact removed.");
  };

  /**
   * Sets the user's competitive target exam setting.
   * 
   * @param {string} exam - Chosen exam name.
   */
  const handleExamChange = (exam) => {
    const sanitizedExam = validateStringLength(sanitizeHTML(exam), 50);
    setUserExam(sanitizedExam);
    localStorage.setItem('serene_prep_exam', sanitizedExam);
    triggerToast(`Exam profile updated to ${sanitizedExam}`);
    setShowSettings(false);
  };

  // Breathing Exercise Timer Loop
  useEffect(() => {
    let interval = null;
    if (isBreathingActive) {
      const config = BREATH_TECHNIQUES[breathTech];
      interval = setInterval(() => {
        setBreathTimer((prev) => {
          if (prev <= 1) {
            // State transition
            if (breathState === 'Idle' || breathState === 'Exhale') {
              setBreathState('Inhale');
              return config.inhale;
            } else if (breathState === 'Inhale') {
              if (config.hold > 0) {
                setBreathState('Hold');
                return config.hold;
              } else {
                setBreathState('Exhale');
                return config.exhale;
              }
            } else if (breathState === 'Hold') {
              setBreathState('Exhale');
              return config.exhale;
            }
            return 4;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(interval);
      setBreathState('Idle');
      setBreathTimer(0);
    }
    return () => clearInterval(interval);
  }, [isBreathingActive, breathState, breathTech]);

  const startBreathing = () => {
    const config = BREATH_TECHNIQUES[breathTech];
    setBreathState('Inhale');
    setBreathTimer(config.inhale);
    setIsBreathingActive(true);
  };

  const stopBreathing = () => {
    setIsBreathingActive(false);
  };

  /**
   * Orchestrates the metrics computation based on client logs.
   * Delegates mathematical formulas to src/utils/wellnessEngine.js.
   * 
   * @returns {Object} Calculated wellness indicators and parameters.
   */
  const calculateMetrics = () => {
    if (logs.length === 0) {
      return {
        wellnessScore: 70,
        burnoutRisk: 'Low',
        focusReadiness: 'Good',
        emotionalStability: 'Stable',
        burnoutRiskColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
        commonTriggers: []
      };
    }

    const wellnessScore = calculateWellnessScore(logs);
    const burnoutRisk = determineBurnoutRisk(logs);
    const focusReadiness = calculateFocusReadiness(logs);
    const emotionalStability = calculateEmotionalStability(logs);
    const commonTriggers = getCommonTriggers(logs);

    let burnoutRiskColor = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
    if (burnoutRisk === 'High') {
      burnoutRiskColor = 'text-red-400 bg-red-500/10 border-red-500/30 animate-pulse';
    } else if (burnoutRisk === 'Moderate') {
      burnoutRiskColor = 'text-amber-400 bg-amber-500/10 border-amber-500/30';
    }

    return {
      wellnessScore,
      burnoutRisk,
      focusReadiness,
      emotionalStability,
      burnoutRiskColor,
      commonTriggers
    };
  };


  const metrics = calculateMetrics();

  // Format Logs for AreaChart (Recent 7 days in order)
  const chartData = [...logs]
    .slice(0, 7)
    .reverse()
    .map(log => ({
      name: log.date.substring(5), // MM-DD
      'Mood Level': log.mood,
      'Stress Level': log.stress,
      sleepHours: log.sleepHours,
      studyHours: log.studyHours
    }));

  return (
    <div className="min-h-screen bg-[#07070a] text-slate-100 relative bg-grid-pattern pb-12">
      {/* Decorative Blur Spheres */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none animate-pulse-glow"></div>
      <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[100px] pointer-events-none animate-pulse-glow" style={{ animationDelay: '1.5s' }}></div>
      <div className="grain-overlay"></div>

      {/* Toast Notification */}
      {toast.show && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border glass-panel animate-slide-up text-sm shadow-2xl`}>
          <span className={`w-2 h-2 rounded-full ${toast.type === 'error' ? 'bg-red-400' : toast.type === 'info' ? 'bg-amber-400' : 'bg-emerald-400'}`}></span>
          <span className="font-medium text-slate-200">{toast.msg}</span>
        </div>
      )}

      {/* Header / Navbar */}
      <header className="sticky top-0 z-40 w-full border-b border-white/5 bg-[#07070a]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight bg-gradient-to-r from-indigo-400 to-purple-300 bg-clip-text text-transparent">
                SerenePrep AI
              </h1>
              <p className="text-[10px] text-slate-400 tracking-wide uppercase font-semibold">
                Wellness Copilot for Competitive Exams
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setShowSettings(!showSettings)} 
              className="text-xs px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 transition-colors flex items-center gap-1.5"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Exam: <strong className="text-indigo-300">{userExam}</strong></span>
            </button>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider hidden sm:inline">
              Local Storage Mode
            </span>
          </div>
        </div>
      </header>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0f0f16] p-6 shadow-2xl animate-slide-up">
            <h2 className="text-lg font-bold text-white mb-4">Choose Your Target Exam</h2>
            <p className="text-xs text-slate-400 mb-4">
              Selecting your target competitive exam helps tailor stress detection thresholds and wellness insights.
            </p>
            <div className="grid grid-cols-1 gap-2 max-h-60 overflow-y-auto pr-1">
              {EXAMS.map(exam => (
                <button
                  key={exam}
                  onClick={() => handleExamChange(exam)}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-all duration-200 ${
                    userExam === exam 
                      ? 'bg-indigo-500/10 border-indigo-500/50 text-indigo-200' 
                      : 'bg-white/5 border-transparent text-slate-300 hover:bg-white/10 hover:border-white/15'
                  }`}
                >
                  {exam}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowSettings(false)}
              className="w-full mt-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 text-xs font-semibold transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        
        {/* Navigation Tabs */}
        <div className="flex border-b border-white/5 mb-6 overflow-x-auto scrollbar-none gap-2">
          {[
            { id: 'overview', label: 'Dashboard Overview', icon: Brain },
            { id: 'checkin', label: 'Daily Check-In', icon: Calendar },
            { id: 'journal', label: 'Mood Journal Log', icon: Heart },
            { id: 'assistant', label: 'AI Wellness Assistant', icon: Sparkles },
            { id: 'analytics', label: 'Wellness Analytics', icon: BarChart2 },
            { id: 'support', label: 'Emergency Support', icon: PhoneCall }
          ].map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id === 'checkin') {
                    setAnalysisResult(null); // Clear previous quick submit screen
                  }
                }}
                className={`flex items-center gap-2 py-3 px-4 border-b-2 font-medium text-sm transition-all duration-200 whitespace-nowrap outline-none ${
                  active 
                    ? 'border-indigo-400 text-indigo-300 bg-indigo-500/5' 
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-white/10'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Global Critical Alerts - Burnout Warning */}
        {metrics.burnoutRisk === 'High' && (
          <div className="mb-6 p-4 rounded-2xl border border-red-500/30 bg-red-500/5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 animate-pulse-glow">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/20 border border-red-500/40 flex items-center justify-center shrink-0">
                <AlertOctagon className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <h3 className="font-bold text-red-200 text-sm">Elevated Burnout Risk Detected</h3>
                <p className="text-xs text-red-300/80 mt-0.5">
                  You have logged repeated high stress levels and low sleep hours. Continuing this pattern poses critical mental exhaustion and study blockages.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setActiveTab('assistant')} 
                className="px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-xs font-bold transition-all shadow-lg shadow-red-500/20"
              >
                Start Breathing Exercise
              </button>
              <button 
                onClick={() => setActiveTab('support')} 
                className="px-4 py-2 rounded-xl bg-white/5 border border-red-500/30 hover:bg-red-500/10 text-red-200 text-xs font-semibold transition-all"
              >
                Talk to Mentors
              </button>
            </div>
          </div>
        )}

        {/* ──────── TAB: OVERVIEW ──────── */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            
            {/* Header / Welcome Banner */}
            <div className="glass-panel rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 overflow-hidden relative border border-white/5">
              <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-indigo-500/10 to-purple-500/10 rounded-full blur-[80px] pointer-events-none"></div>
              <div className="space-y-2 relative z-10">
                <span className="text-[10px] font-bold text-indigo-400 tracking-wider uppercase bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-full">
                  Exam Prep Copilot
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
                  Keep breathing. Keep growing.
                </h2>
                <p className="text-sm text-slate-300 max-w-xl leading-relaxed">
                  Your preparation for <strong className="text-indigo-300 font-bold">{userExam}</strong> is a marathon. 
                   SerenePrep helps you manage the mental toll, analyze study burnout, and calm exam anxiety locally.
                </p>
              </div>
              <div className="flex items-center gap-3 relative z-10 shrink-0 w-full md:w-auto">
                <button 
                  onClick={() => setActiveTab('checkin')} 
                  className="flex-1 md:flex-none px-5 py-3 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white text-sm font-bold shadow-lg shadow-indigo-500/25 transition-all hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Check In Today</span>
                </button>
                <button 
                  onClick={() => setActiveTab('assistant')} 
                  className="flex-1 md:flex-none px-5 py-3 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 text-slate-200 text-sm font-semibold transition-all hover:-translate-y-0.5 active:translate-y-0"
                >
                  Quick Calm Down
                </button>
              </div>
            </div>

            {/* AI Wellness Metrics Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* Card 1: Wellness Score */}
              <div className="glass-panel rounded-2xl p-5 border border-white/5 flex flex-col justify-between min-h-36">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Wellness Score</span>
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/15 flex items-center justify-center">
                    <Heart className="w-4 h-4 text-indigo-400" />
                  </div>
                </div>
                <div className="mt-4">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-white tracking-tight">{metrics.wellnessScore}</span>
                    <span className="text-xs text-slate-500">/ 100</span>
                  </div>
                  <div className="w-full bg-white/5 rounded-full h-1.5 mt-2">
                    <div 
                      className="bg-gradient-to-r from-indigo-500 to-purple-400 h-1.5 rounded-full transition-all duration-1000" 
                      style={{ width: `${metrics.wellnessScore}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Card 2: Burnout Risk */}
              <div className="glass-panel rounded-2xl p-5 border border-white/5 flex flex-col justify-between min-h-36">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Burnout Risk</span>
                  <div className="w-8 h-8 rounded-lg bg-red-500/15 flex items-center justify-center">
                    <AlertOctagon className="w-4 h-4 text-red-400" />
                  </div>
                </div>
                <div className="mt-4">
                  <span className={`text-xl font-bold px-3 py-1 rounded-xl border ${metrics.burnoutRiskColor}`}>
                    {metrics.burnoutRisk}
                  </span>
                  <p className="text-[10px] text-slate-400 mt-3 font-medium">
                    {metrics.burnoutRisk === 'High' 
                      ? 'Urgent attention required. Take break.' 
                      : metrics.burnoutRisk === 'Moderate' 
                      ? 'Stress rising. Monitor closely.' 
                      : 'Emotional indicators stable.'}
                  </p>
                </div>
              </div>

              {/* Card 3: Focus Readiness */}
              <div className="glass-panel rounded-2xl p-5 border border-white/5 flex flex-col justify-between min-h-36">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Focus Readiness</span>
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                  </div>
                </div>
                <div className="mt-4">
                  <span className="text-xl font-extrabold text-white">{metrics.focusReadiness}</span>
                  <p className="text-[10px] text-slate-400 mt-2">
                    Based on study hours vs sleep ratio.
                  </p>
                </div>
              </div>

              {/* Card 4: Emotional Stability */}
              <div className="glass-panel rounded-2xl p-5 border border-white/5 flex flex-col justify-between min-h-36">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Emotional Stability</span>
                  <div className="w-8 h-8 rounded-lg bg-purple-500/15 flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-purple-400" />
                  </div>
                </div>
                <div className="mt-4">
                  <span className="text-xl font-extrabold text-white">{metrics.emotionalStability}</span>
                  <p className="text-[10px] text-slate-400 mt-2">
                    Measures mood fluctuation intensity.
                  </p>
                </div>
              </div>

            </div>

            {/* Dashboard Overview Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left 2 Cols: Recent Log and Insights */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* AI Insights Panel */}
                <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
                    <h3 className="font-bold text-white text-sm">Personalized AI Insights (Local Model)</h3>
                  </div>
                  <div className="grid grid-cols-1 gap-3">
                    {logs.length > 0 && logs[0].analysis && logs[0].analysis.insights.length > 0 ? (
                      logs[0].analysis.insights.map((insight, idx) => (
                        <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/5 text-xs text-slate-300 leading-relaxed flex items-start gap-3">
                          <span className="text-indigo-400 text-base font-bold shrink-0 mt-0.5">•</span>
                          <p>{insight}</p>
                        </div>
                      ))
                    ) : (
                      <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-xs text-slate-400 leading-relaxed flex items-start gap-3">
                        <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        <p>No log history found. Log today's journal entry to get smart recommendations for study routines, test anxiety, and stress thresholds.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Mood and Stress Charts (Simplified View) */}
                <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-white text-sm">Mood vs. Stress Level Trends (7 Entries)</h3>
                    <button onClick={() => setActiveTab('analytics')} className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1">
                      <span>View Detailed Analytics</span>
                      <TrendingUp className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="h-60 w-full">
                    {logs.length > 0 ? (
                      <ResponsiveContainer height={240}>
                        <AreaChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip />
                          <Area dataKey="Mood Level" />
                        </AreaChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center border border-dashed border-white/10 rounded-xl">
                        <p className="text-xs text-slate-500 text-center">No logs logged. Check in today to see graphs.</p>
                      </div>
                    )}
                  </div>
                </div>

              </div>

              {/* Right 1 Col: Quick Tools, Affirmation, and Disclaimer */}
              <div className="space-y-6">
                
                {/* positive Affirmation Carousel */}
                <div className="glass-panel rounded-2xl p-6 border border-indigo-500/20 bg-indigo-500/5 relative overflow-hidden flex flex-col justify-between min-h-56">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl"></div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">Exam Prep Affirmation</span>
                      <Sparkles className="w-4 h-4 text-indigo-300" />
                    </div>
                    <p className="text-sm font-semibold text-slate-100 leading-relaxed italic">
                      "{AFFIRMATIONS[affirmationIdx]}"
                    </p>
                  </div>
                  <button
                    onClick={() => setAffirmationIdx((prev) => (prev + 1) % AFFIRMATIONS.length)}
                    className="mt-6 w-full py-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-bold transition-all shadow-md shadow-indigo-500/15"
                  >
                    Generate New Affirmation
                  </button>
                </div>

                {/* Common Triggers Card */}
                <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-4">
                  <h3 className="font-bold text-white text-xs uppercase tracking-wider">Top Exam Stressors</h3>
                  <div className="space-y-2">
                    {metrics.commonTriggers.length > 0 ? (
                      metrics.commonTriggers.slice(0, 4).map((trigger, i) => (
                        <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/5">
                          <span className="text-xs text-slate-300 font-medium">{trigger.name}</span>
                          <span className="text-xs font-bold bg-indigo-500/15 border border-indigo-500/35 text-indigo-300 px-2 py-0.5 rounded-full">
                            {trigger.count} {trigger.count === 1 ? 'time' : 'times'}
                          </span>
                        </div>
                      ))
                    ) : (
                      <div className="text-xs text-slate-500 p-2 text-center">No stressors detected yet. Keep logging.</div>
                    )}
                  </div>
                </div>

                {/* Strict Medical & Privacy Disclaimer */}
                <div className="p-4 rounded-2xl border border-white/5 bg-white/5 space-y-2.5">
                  <div className="flex items-center gap-2 text-slate-300">
                    <ShieldAlert className="w-4 h-4 text-amber-400" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Strict Disclaimer & Privacy</span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal">
                    SerenePrep is a self-assessment tool meant to promote reflective wellness habits during exam study. It is <strong>NOT a substitute for professional medical advice, diagnosis, treatment, or psychotherapy</strong>. 
                  </p>
                  <p className="text-[10px] text-slate-400 leading-normal">
                    🔒 <strong>100% Data Privacy:</strong> All logged moods, emotions, hours, and journals are saved <strong>exclusively in your browser's Local Storage</strong>. No user information is uploaded to external clouds.
                  </p>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* ──────── TAB: DAILY CHECK-IN ──────── */}
        {activeTab === 'checkin' && (
          <div className="max-w-3xl mx-auto space-y-6">
            
            <div className="space-y-1 text-center mb-4">
              <h2 className="text-xl font-bold text-white">Daily Wellness Check-In</h2>
              <p className="text-xs text-slate-400">
                Log your statistics for today. SerenePrep's local NLP parses emotional spikes and tracks potential burnouts.
              </p>
            </div>

            <div className="glass-panel rounded-3xl p-6 md:p-8 border border-white/5">
              <form onSubmit={handleCheckInSubmit} className="space-y-6">
                {/* 1. Emoji Mood Selection */}

                <div className="space-y-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-300 block">
                    How is your general mood today? *
                  </span>
                  <div className="grid grid-cols-5 gap-2 sm:gap-3">
                    {MOODS.map(m => {
                      const selected = formMood === m.val;
                      return (
                        <button
                          key={m.val}
                          type="button"
                          onClick={() => setFormMood(m.val)}
                          aria-label={`Select mood: ${m.label}`}
                          className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all text-center ${
                            selected 
                              ? `${m.color} border-2 border-indigo-400 scale-[1.03] shadow-lg shadow-indigo-500/10` 
                              : 'bg-white/5 border-transparent text-slate-400 hover:bg-white/10 hover:text-slate-300'
                          }`}
                        >
                          <span className="text-2xl sm:text-3xl select-none" aria-hidden="true">{m.emoji}</span>
                          <span className="text-[10px] font-bold hidden sm:inline">{m.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Stress Level Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs font-semibold uppercase tracking-wider text-slate-300">
                    <label htmlFor="checkin-stress-slider">Current Stress Level (1-10)</label>
                    <span className="text-indigo-400 font-extrabold text-sm">{formStress} / 10</span>
                  </div>
                  <input
                    id="checkin-stress-slider"
                    type="range"
                    min="1"
                    max="10"
                    step="0.5"
                    value={formStress}
                    onChange={(e) => setFormStress(e.target.value)}
                    className="w-full accent-indigo-400 h-1.5 bg-white/10 rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[9px] text-slate-400 font-medium">
                    <span>1 - Peaceful / Calm</span>
                    <span>5 - Moderate Pressure</span>
                    <span>10 - Severe Exhaustion / Anxiety</span>
                  </div>
                </div>

                {/* 3. Hours Inputs Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  
                  {/* Energy level */}
                  <div className="space-y-2">
                    <label htmlFor="checkin-energy-level" className="text-xs font-semibold uppercase tracking-wider text-slate-300 block">
                      Energy Level (1-5)
                    </label>
                    <select
                      id="checkin-energy-level"
                      value={formEnergy}
                      onChange={(e) => setFormEnergy(Number(e.target.value))}
                      className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-indigo-400"
                    >
                      <option value="1" className="bg-[#0f0f16]">1 - Low / Depleted</option>
                      <option value="2" className="bg-[#0f0f16]">2 - Slow</option>
                      <option value="3" className="bg-[#0f0f16]">3 - Moderate</option>
                      <option value="4" className="bg-[#0f0f16]">4 - Good / Active</option>
                      <option value="5" className="bg-[#0f0f16]">5 - Highly Energized</option>
                    </select>
                  </div>

                  {/* Sleep Hours */}
                  <div className="space-y-2">
                    <label htmlFor="checkin-sleep-hours" className="text-xs font-semibold uppercase tracking-wider text-slate-300 block">
                      Sleep Last Night (Hours)
                    </label>
                    <input
                      id="checkin-sleep-hours"
                      type="number"
                      min="0"
                      max="24"
                      step="0.5"
                      required
                      value={formSleep}
                      onChange={(e) => setFormSleep(e.target.value)}
                      className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-indigo-400"
                    />
                  </div>

                  {/* Study Hours */}
                  <div className="space-y-2">
                    <label htmlFor="checkin-study-hours" className="text-xs font-semibold uppercase tracking-wider text-slate-300 block">
                      Study Time Today (Hours)
                    </label>
                    <input
                      id="checkin-study-hours"
                      type="number"
                      min="0"
                      max="24"
                      step="0.5"
                      required
                      value={formStudy}
                      onChange={(e) => setFormStudy(e.target.value)}
                      className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-indigo-400"
                    />
                  </div>

                </div>

                {/* 4. Journal Reflection */}
                <div className="space-y-2">
                  <label htmlFor="checkin-journal-textarea" className="text-xs font-semibold uppercase tracking-wider text-slate-300 block">
                    Daily Reflection Journal (AI Sentiment Analysis)
                  </label>
                  <textarea
                    id="checkin-journal-textarea"
                    rows="4"
                    value={formJournal}
                    onChange={(e) => setFormJournal(e.target.value)}
                    placeholder="Write how your study session went. Are mock test results bothering you? Are you stressed about backlogs or peer comparisons? Expressing your thoughts relieves anxiety..."
                    className="w-full bg-white/5 border border-white/15 rounded-2xl p-4 text-xs text-white outline-none focus:border-indigo-400 resize-none leading-relaxed placeholder-slate-500"
                  />
                  <p className="text-[10px] text-slate-500">
                    💡 Our offline NLP parses words like 'mock test', 'scores', 'parents', 'backlog' to highlight stress triggers.
                  </p>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={isAnalyzing}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white font-bold text-sm transition-all shadow-lg shadow-indigo-500/20 disabled:opacity-50 disabled:pointer-events-none"
                >
                  {isAnalyzing ? 'Analyzing Reflection with Local AI Model...' : 'Submit Log & Run AI Analysis'}
                </button>

              </form>
            </div>

            {/* Analysis Result Drawer */}
            {analysisResult && (
              <div className="glass-panel rounded-3xl p-6 border border-indigo-500/30 bg-indigo-500/5 space-y-4 animate-slide-up">
                <div className="flex items-center justify-between border-b border-indigo-500/20 pb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-indigo-400" />
                    <h3 className="font-bold text-white text-sm">AI Journal Analysis Results</h3>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-bold uppercase tracking-wider ${
                    analysisResult.sentiment === 'Positive' 
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' 
                      : analysisResult.sentiment === 'Negative' 
                      ? 'bg-red-500/10 text-red-400 border border-red-500/30' 
                      : 'bg-slate-500/10 text-slate-300 border border-slate-500/30'
                  }`}>
                    Sentiment: {analysisResult.sentiment}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Emotions Detected */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Detected Emotions</h4>
                    <div className="space-y-2">
                      {analysisResult.emotions.length > 0 ? (
                        analysisResult.emotions.map((em, i) => (
                          <div key={i} className="space-y-1">
                            <div className="flex justify-between text-xs font-medium">
                              <span className="text-slate-300">{em.emotion}</span>
                              <span className="text-slate-400">{em.intensity}%</span>
                            </div>
                            <div className="w-full bg-white/5 rounded-full h-1">
                              <div className="bg-indigo-400 h-1 rounded-full" style={{ width: `${em.intensity}%` }}></div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-slate-500 italic">No strong emotional patterns detected.</p>
                      )}
                    </div>
                  </div>

                  {/* Triggers Detected */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Detected Stresses Triggers</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {analysisResult.triggers.length > 0 ? (
                        analysisResult.triggers.map((t, i) => (
                          <span key={i} className="text-[10px] font-bold bg-white/5 border border-white/10 text-slate-200 px-2.5 py-1 rounded-lg">
                            ⚠️ {t}
                          </span>
                        ))
                      ) : (
                        <p className="text-xs text-slate-500 italic">No specific external triggers identified.</p>
                      )}
                    </div>
                  </div>

                </div>

                {/* Wellness Copilot Recommendations */}
                <div className="space-y-2 pt-2 border-t border-indigo-500/20">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Wellness Recommendations</h4>
                  <div className="space-y-2">
                    {analysisResult.insights.map((insight, idx) => (
                      <p key={idx} className="text-xs text-slate-300 bg-white/5 p-3 rounded-xl border border-white/5 leading-relaxed">
                        💡 {insight}
                      </p>
                    ))}
                  </div>
                </div>

                <div className="text-center pt-2">
                  <button 
                    onClick={() => setActiveTab('journal')}
                    className="text-xs text-indigo-300 hover:text-indigo-200 font-semibold underline"
                  >
                    View All Past Journal Logs
                  </button>
                </div>
              </div>
            )}

          </div>
        )}

        {/* ──────── TAB: MOOD JOURNAL LOG ──────── */}
        {activeTab === 'journal' && (
          <div className="space-y-6">
            
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-xl font-bold text-white">Mood Journal History</h2>
                <p className="text-xs text-slate-400">Review your past self-reflections and local AI diagnostics.</p>
              </div>
              {logs.length > 0 && (
                <button
                  onClick={handleClearAllLogs}
                  className="px-3.5 py-1.5 rounded-lg border border-red-500/30 hover:bg-red-500/10 text-red-400 text-xs font-semibold transition-colors flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear All Log History</span>
                </button>
              )}
            </div>

            {/* List of Entries */}
            <div className="space-y-4">
              {logs.length > 0 ? (
                logs.map(log => {
                  const currentMood = MOODS.find(m => m.val === log.mood) || MOODS[2];
                  return (
                    <div key={log.id} className="glass-panel rounded-2xl p-5 border border-white/5 space-y-4 relative group">
                      
                      {/* Delete Button */}
                      <button
                        onClick={() => handleDeleteLog(log.id)}
                        aria-label="Delete entry"
                        className="absolute top-4 right-4 text-slate-500 hover:text-red-400 transition-colors p-1.5 rounded-lg hover:bg-white/5 opacity-0 group-hover:opacity-100 focus:opacity-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      {/* Top Row - Date & Core stats */}
                      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                        <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-lg border border-indigo-500/20 shrink-0 self-start">
                          {log.date}
                        </span>
                        
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          {/* Mood */}
                          <span className={`px-2 py-0.5 rounded-md border font-medium flex items-center gap-1.5 ${currentMood.color}`}>
                            <span>{currentMood.emoji}</span>
                            <span>Mood: {currentMood.label}</span>
                          </span>

                          {/* Stress */}
                          <span className={`px-2 py-0.5 rounded-md border font-medium ${
                            log.stress >= 8 
                              ? 'bg-red-500/10 border-red-500/30 text-red-400' 
                              : log.stress >= 5 
                              ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' 
                              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                          }`}>
                            Stress: {log.stress}/10
                          </span>

                          {/* Study & Sleep hours */}
                          <span className="bg-white/5 border border-white/10 px-2 py-0.5 rounded-md text-slate-300">
                            Study: {log.studyHours}h
                          </span>
                          <span className="bg-white/5 border border-white/10 px-2 py-0.5 rounded-md text-slate-300">
                            Sleep: {log.sleepHours}h
                          </span>
                        </div>
                      </div>

                      {/* Journal Reflection Text */}
                      {log.journalText ? (
                        <p className="text-xs text-slate-300 leading-relaxed italic bg-white/5 p-3.5 rounded-xl border border-white/5">
                          "{log.journalText}"
                        </p>
                      ) : (
                        <p className="text-xs text-slate-500 italic bg-white/5 p-3.5 rounded-xl border border-white/5">
                          No journal text recorded for this check-in.
                        </p>
                      )}

                      {/* AI Sentiment Analysis breakdown */}
                      {log.analysis && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-white/5 text-[11px]">
                          <div>
                            <span className="text-slate-400 block font-medium">Sentiment:</span>
                            <span className={`font-bold uppercase ${
                              log.analysis.sentiment === 'Positive' ? 'text-emerald-400' : log.analysis.sentiment === 'Negative' ? 'text-red-400' : 'text-slate-300'
                            }`}>
                              {log.analysis.sentiment} ({log.analysis.score})
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400 block font-medium">Primary Triggers:</span>
                            <span className="text-slate-200">
                              {log.analysis.triggers.length > 0 ? log.analysis.triggers.join(', ') : 'None detected'}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400 block font-medium">AI Insights Summary:</span>
                            <span className="text-slate-300 italic">
                              {log.analysis.insights.length > 0 ? log.analysis.insights[0] : 'Rest, sleep, and continue preparation.'}
                            </span>
                          </div>
                        </div>
                      )}

                    </div>
                  );
                })
              ) : (
                <div className="p-12 text-center border border-dashed border-white/10 rounded-2xl">
                  <p className="text-xs text-slate-400 mb-3">No mood logs saved yet.</p>
                  <button 
                    onClick={() => setActiveTab('checkin')} 
                    className="px-4 py-2 rounded-xl bg-indigo-500 text-xs font-bold text-white hover:bg-indigo-600 transition-colors"
                  >
                    Log Daily Stats
                  </button>
                </div>
              )}
            </div>

          </div>
        )}

        {/* ──────── TAB: AI WELLNESS ASSISTANT ──────── */}
        {activeTab === 'assistant' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left 2 Cols: Breathing Exercise & Study Breaks */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Interactive Breathing Guide */}
              <div className="glass-panel rounded-3xl p-6 md:p-8 border border-white/5 relative overflow-hidden flex flex-col items-center">
                <div className="absolute top-0 left-0 w-full h-1 bg-indigo-500/20">
                  {isBreathingActive && (
                    <div 
                      className="bg-indigo-400 h-full transition-all duration-1000 ease-linear"
                      style={{ 
                        width: `${(breathTimer / (breathState === 'Inhale' ? BREATH_TECHNIQUES[breathTech].inhale : breathState === 'Hold' ? BREATH_TECHNIQUES[breathTech].hold : BREATH_TECHNIQUES[breathTech].exhale)) * 100}%` 
                      }}
                    ></div>
                  )}
                </div>

                <div className="w-full flex justify-between items-center mb-6">
                  <div>
                    <h3 className="font-bold text-white text-sm">Mindfulness Breathing Guide</h3>
                    <p className="text-[10px] text-slate-400">Calm your sympathetic nervous system before tests.</p>
                  </div>
                  
                  {/* Select Breath Pattern */}
                  <label htmlFor="breathing-pattern-select" className="sr-only">Choose Breathing Pattern</label>
                  <select
                    id="breathing-pattern-select"
                    disabled={isBreathingActive}
                    value={breathTech}
                    onChange={(e) => setBreathTech(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none disabled:opacity-50"
                  >
                    <option value="4-7-8" className="bg-[#0f0f16]">4-7-8 Breath (Anxiety)</option>
                    <option value="box" className="bg-[#0f0f16]">Box Breathing (Focus)</option>
                    <option value="equal" className="bg-[#0f0f16]">5-5 Equal (Calm)</option>
                  </select>

                </div>

                {/* Animated Breathing Circle */}
                <div className="h-64 flex flex-col items-center justify-center relative">
                  
                  {/* Outer pulsating circle ring */}
                  <div className={`w-40 h-40 rounded-full border border-indigo-500/20 absolute ${
                    isBreathingActive && breathState === 'Inhale' 
                      ? 'scale-150 duration-[4000ms] transition-transform ease-in-out' 
                      : isBreathingActive && breathState === 'Exhale' 
                      ? 'scale-100 duration-[8000ms] transition-transform ease-in-out' 
                      : ''
                  }`}></div>

                  {/* Breathing Ring */}
                  <div 
                    className={`w-32 h-32 rounded-full flex flex-col items-center justify-center relative z-10 transition-all text-center ${
                      breathState === 'Inhale' 
                        ? 'bg-indigo-500/20 border-2 border-indigo-400 scale-125 duration-[4000ms]' 
                        : breathState === 'Hold' 
                        ? 'bg-purple-500/20 border-2 border-purple-400 scale-125 duration-[4000ms]' 
                        : breathState === 'Exhale' 
                        ? 'bg-pink-500/20 border-2 border-pink-400 scale-100 duration-[8000ms]' 
                        : 'bg-white/5 border border-white/10'
                    }`}
                  >
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      {breathState === 'Idle' ? 'Ready' : breathState}
                    </span>
                    {breathTimer > 0 && (
                      <span className="text-3xl font-extrabold text-white mt-1 animate-pulse">
                        {breathTimer}s
                      </span>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="w-full flex gap-3 mt-4 max-w-sm">
                  {!isBreathingActive ? (
                    <button
                      onClick={startBreathing}
                      className="w-full py-3 rounded-2xl bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20 transition-all"
                    >
                      <Play className="w-4 h-4 fill-white" />
                      <span>Start Breathing ({breathTech})</span>
                    </button>
                  ) : (
                    <button
                      onClick={stopBreathing}
                      className="w-full py-3 rounded-2xl bg-red-500 hover:bg-red-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-red-500/20 transition-all"
                    >
                      <Square className="w-4 h-4 fill-white animate-pulse" />
                      <span>Stop Exercise</span>
                    </button>
                  )}
                </div>

                <div className="mt-4 text-center">
                  <p className="text-[10px] text-slate-400 leading-normal max-w-md">
                    <strong>Instructions:</strong> {BREATH_TECHNIQUES[breathTech].name}. 
                    {breathTech === '4-7-8' && " Inhale quietly through nose for 4s, hold breath for 7s, exhale completely through mouth for 8s."}
                    {breathTech === 'box' && " Inhale 4s, hold 4s, exhale 4s, hold empty 4s. Promotes mental alertness."}
                    {breathTech === 'equal' && " Inhale 5s, exhale 5s. Ideal for grounding before studying physics or solving paper."}
                  </p>
                </div>

              </div>

              {/* Study Breaks & Focus Suggestions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Study-Break Suggestions */}
                <div className="glass-panel rounded-2xl p-5 border border-white/5 space-y-4">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Mindful Study Breaks</h4>
                  <div className="space-y-2.5">
                    {[
                      { title: "2-Minute Palming (Eye Stretch)", desc: "Rub hands together until warm. Place palms over closed eyes for 60 seconds to relieve optic fatigue." },
                      { title: "The 20-20-20 Vision Rule", desc: "Every 20 minutes of reading, look at an object 20 feet away for 20 seconds to reset lens focus." },
                      { title: "Hydration & Neck Roll Stretch", desc: "Drink a glass of cold water. Slowly rotate your head 5 times clockwise, then counter-clockwise." },
                      { title: "5-Minute Walking Reset", desc: "Stand up, leave your study desk, walk without looking at your phone. Restores blood circulation." }
                    ].map((item, i) => (
                      <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-1">
                        <span className="text-xs font-bold text-indigo-300 block">{item.title}</span>
                        <p className="text-[10px] text-slate-400 leading-normal">{item.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Focus Improvement Tips */}
                <div className="glass-panel rounded-2xl p-5 border border-white/5 space-y-4">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Exam Focus Improvement Tips</h4>
                  <div className="space-y-2.5">
                    {[
                      { title: "Implement Pomodoro (25-5)", desc: "Set a timer. Study for 25 minutes with 100% focus (no phone). Take a 5-minute break. Repeat 4 times, then take 20 min break." },
                      { title: "Block Digital Dopamine", desc: "Place your phone in another room or use focus mode. Digital distractions during study degrade neural recall strength." },
                      { title: "The 'Just 5 Minutes' Trick", desc: "When facing study resistance, tell yourself you will study for only 5 minutes. Usually, momentum carries you forward." },
                      { title: "Review Errors Log first", desc: "Spend the first 15 minutes of study reviewing yesterday's mock test errors. Solidifies memory associations." }
                    ].map((item, i) => (
                      <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-1">
                        <span className="text-xs font-bold text-purple-300 block">{item.title}</span>
                        <p className="text-[10px] text-slate-400 leading-normal">{item.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>

            {/* Right 1 Col: Sleep recommendations, Affirmations */}
            <div className="space-y-6">
              
              {/* Positive Affirmation Generator */}
              <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-4">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Stress-Relieving Affirmations</h4>
                <p className="text-xs text-slate-300 italic bg-white/5 p-4 rounded-xl border border-white/5 leading-relaxed">
                  "{AFFIRMATIONS[affirmationIdx]}"
                </p>
                <button
                  onClick={() => setAffirmationIdx((prev) => (prev + 1) % AFFIRMATIONS.length)}
                  className="w-full py-2.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-bold transition-all"
                >
                  Generate Next Affirmation
                </button>
              </div>

              {/* Sleep Hygiene Guidelines */}
              <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-4">
                <div className="flex items-center gap-2">
                  <Moon className="w-5 h-5 text-indigo-300" />
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Sleep & Memory Consolidation</h4>
                </div>
                <p className="text-[10.5px] text-slate-400 leading-relaxed">
                  Sacrificing sleep for extra hours of study is counterproductive. Studies show sleep is when the brain transfers information from short-term memory to long-term memory.
                </p>
                <div className="space-y-2 pt-2">
                  <div className="flex items-start gap-2.5 text-xs text-slate-300">
                    <span className="text-indigo-400">•</span>
                    <p className="text-[10px]"><strong>Aim for 7 hours:</strong> Consistent sleep cycles maintain cognitive processing speed during calculations.</p>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-slate-300">
                    <span className="text-indigo-400">•</span>
                    <p className="text-[10px]"><strong>No Screens 30 min before bed:</strong> Blue light blocks melatonin synthesis, reducing sleep quality.</p>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-slate-300">
                    <span className="text-indigo-400">•</span>
                    <p className="text-[10px]"><strong>Cool, dark study room:</strong> Prepares the body temperature for deep recovery sleep.</p>
                  </div>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ──────── TAB: WELLNESS ANALYTICS ──────── */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Left Column: Stats & Triggers list */}
              <div className="space-y-6">
                
                {/* Wellness score circle gauge */}
                <div className="glass-panel rounded-2xl p-6 border border-white/5 flex flex-col items-center justify-center text-center">
                  <span className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-4">Wellness Index Score</span>
                  
                  <div className="relative w-32 h-32 flex items-center justify-center">
                    {/* SVG Circular indicator */}
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="64"
                        cy="64"
                        r="54"
                        stroke="rgba(255,255,255,0.05)"
                        strokeWidth="10"
                        fill="transparent"
                      />
                      <circle
                        cx="64"
                        cy="64"
                        r="54"
                        stroke="url(#progressGrad)"
                        strokeWidth="10"
                        fill="transparent"
                        strokeDasharray={2 * Math.PI * 54}
                        strokeDashoffset={2 * Math.PI * 54 * (1 - metrics.wellnessScore / 100)}
                        strokeLinecap="round"
                        className="transition-all duration-1000"
                      />
                      <defs>
                        <linearGradient id="progressGrad" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#818cf8"/>
                          <stop offset="100%" stopColor="#f472b6"/>
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute text-center">
                      <span className="text-3xl font-extrabold text-white">{metrics.wellnessScore}</span>
                      <span className="text-xs text-slate-400 block mt-0.5">out of 100</span>
                    </div>
                  </div>

                  <p className="text-[10px] text-slate-400 leading-normal max-w-xs mt-4">
                    This score is dynamically computed from your recent mood state, sleep hours, stress logs, and study balance.
                  </p>
                </div>

                {/* Stresses trigger list */}
                <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-4">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">Stresses Triggers Detected</h3>
                  <div className="space-y-2.5">
                    {metrics.commonTriggers.length > 0 ? (
                      metrics.commonTriggers.map((t, idx) => (
                        <div key={idx} className="flex justify-between items-center p-2.5 rounded-xl bg-white/5 border border-white/5">
                          <div className="flex items-center gap-2">
                            <span className="text-amber-400 text-xs">⚠️</span>
                            <span className="text-xs font-semibold text-slate-200">{t.name}</span>
                          </div>
                          <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 font-bold">
                            {t.count} logs
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500 italic p-2 text-center">No stress triggers detected yet. Maintain journaling check-ins.</p>
                    )}
                  </div>
                </div>

              </div>

              {/* Right 2 Columns: History graphs */}
              <div className="md:col-span-2 space-y-6">
                
                {/* Graph 1: Mood vs Stress */}
                <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-4">
                  <h3 className="text-sm font-bold text-white">Mood vs. Stress levels (Last 7 Logs)</h3>
                  <div className="h-64">
                    {logs.length > 0 ? (
                      <ResponsiveContainer height={256}>
                        <AreaChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip />
                          <Area dataKey="Mood Level" />
                        </AreaChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center border border-dashed border-white/10 rounded-xl">
                        <p className="text-xs text-slate-500">No logs logged. Check in to visualize trends.</p>
                      </div>
                    )}
                  </div>
                  <div className="flex justify-center gap-4 text-[10px]">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-400"></span>
                      <span className="text-slate-300 font-semibold">Mood Level (1-5)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-purple-400"></span>
                      <span className="text-slate-300 font-semibold">Stress Level (1-10)</span>
                    </div>
                  </div>
                </div>

                {/* Graph 2: Study vs Sleep hours */}
                <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-4">
                  <h3 className="text-sm font-bold text-white">Study vs. Sleep Hours Balance (Last 7 Logs)</h3>
                  <div className="h-64">
                    {logs.length > 0 ? (
                      <ResponsiveContainer height={256}>
                        <BarChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="studyHours" />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center border border-dashed border-white/10 rounded-xl">
                        <p className="text-xs text-slate-500">No logs logged. Check in to visualize trends.</p>
                      </div>
                    )}
                  </div>
                  <div className="flex justify-center gap-4 text-[10px]">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-purple-400"></span>
                      <span className="text-slate-300 font-semibold">Study Time (Hours)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-pink-400"></span>
                      <span className="text-slate-300 font-semibold">Sleep Last Night (Hours)</span>
                    </div>
                  </div>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* ──────── TAB: SUPPORT / EMERGENCY CONTACTS ──────── */}
        {activeTab === 'support' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left 2 Columns: Helplines & Guidance */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* National Student Helplines (India-focused for competitive exams) */}
              <div className="glass-panel rounded-3xl p-6 md:p-8 border border-white/5 space-y-6">
                <div>
                  <h3 className="font-bold text-white text-lg flex items-center gap-2">
                    <PhoneCall className="w-5 h-5 text-indigo-400" />
                    <span>Trusted Professional Student Helplines</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Free, confidential, and professional mental health support. Do not hesitate to call if you are feeling overwhelmed or distressed during this result/exam season.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {[
                    { name: 'Tele-MANAS (Govt of India)', number: '14416 or 1800-891-4416', desc: '24/7 National Mental Health helpline. Multilingual crisis counselors trained in academic anxiety.' },
                    { name: 'Vandrevala Foundation Helpline', number: '+91-9999 666 555', desc: '24/7 free mental health counseling. Specialized student stress support.' },
                    { name: 'AASRA Student Support', number: '+91-98204 66726', desc: '24/7 suicide prevention and emotional crisis assistance helpline.' },
                    { name: 'Kiran Helpline (Govt of India)', number: '1800-599-0019', desc: 'Mental health rehabilitation and support services helpline run by Govt.' }
                  ].map((helpline, i) => (
                    <div key={i} className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2 flex flex-col justify-between">
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-indigo-300 block">{helpline.name}</span>
                        <p className="text-[10.5px] text-slate-400 leading-normal">{helpline.desc}</p>
                      </div>
                      <div className="pt-3 border-t border-white/5 mt-2">
                        <span className="text-xs font-bold text-white select-all">
                          📞 {helpline.number}
                        </span>
                      </div>
                    </div>
                  ))}

                </div>

                {/* Self-Awareness Warning */}
                <div className="p-4 rounded-2xl bg-[#f87171]/5 border border-[#f87171]/20 space-y-2">
                  <h4 className="text-xs font-bold text-red-200">When to seek professional help immediately:</h4>
                  <ul className="list-disc pl-4 space-y-1 text-[10.5px] text-red-300/80 leading-relaxed">
                    <li>Persistent sleeplessness for more than 4 days.</li>
                    <li>Feelings of worthlessness, hopelessness, or thoughts of self-harm.</li>
                    <li>Severe panic attacks, heart palpitations, or shortness of breath before exams.</li>
                    <li>Total loss of motivation or inability to study or perform basic daily functions.</li>
                  </ul>
                </div>
              </div>

              {/* Strict Medical Disclaimer reminder */}
              <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-3">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Medical Advice Disclaimer</h4>
                <p className="text-[10.5px] text-slate-400 leading-relaxed">
                  SerenePrep is designed solely as an interactive mood tracker and self-reflection log for students. <strong>The insights, recommendations, and calculations generated by this local client application do not constitute psychiatric evaluation, clinical diagnosis, therapy, or professional medical recommendations.</strong>
                </p>
                <p className="text-[10.5px] text-slate-400 leading-relaxed">
                  If you are struggling with severe academic pressure, parental disputes, or clinical anxiety, please share your thoughts with a family member, counselor, mentor, or contact one of the helplines listed above.
                </p>
              </div>

            </div>

            {/* Right 1 Column: Personal Trusted Contacts */}
            <div className="space-y-6">
              
              {/* Mentors / Trusted Contacts list */}
              <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-4">
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <UserPlus className="w-4 h-4 text-indigo-400" />
                    <span>My Trusted Contacts</span>
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Saved locally. Call them when stress peaks.</p>
                </div>

                {/* Add Mentor Form */}
                <form onSubmit={handleAddMentor} className="space-y-3 pt-2">
                  <div className="space-y-1">
                    <label htmlFor="mentor-name-input" className="sr-only">Contact Name</label>
                    <input
                      id="mentor-name-input"
                      type="text"
                      required
                      placeholder="Contact Name (e.g. Mentor, Mom)"
                      value={newMentorName}
                      onChange={(e) => setNewMentorName(e.target.value)}
                      className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-indigo-400"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="mentor-phone-input" className="sr-only">Phone Number or Email</label>
                    <input
                      id="mentor-phone-input"
                      type="tel"
                      required
                      placeholder="Phone Number / Email"
                      value={newMentorPhone}
                      onChange={(e) => setNewMentorPhone(e.target.value)}
                      className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-indigo-400"
                    />
                  </div>
                  <div className="flex gap-2">
                    <label htmlFor="mentor-role-select" className="sr-only">Relationship Role</label>
                    <select
                      id="mentor-role-select"
                      value={newMentorRole}
                      onChange={(e) => setNewMentorRole(e.target.value)}
                      className="flex-1 bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-300 outline-none"
                    >
                      <option value="Mentor" className="bg-[#0f0f16]">Mentor</option>
                      <option value="Parent" className="bg-[#0f0f16]">Parent</option>
                      <option value="Teacher" className="bg-[#0f0f16]">Teacher</option>
                      <option value="Friend" className="bg-[#0f0f16]">Friend</option>
                      <option value="Counselor" className="bg-[#0f0f16]">Counselor</option>
                    </select>

                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs transition-colors shrink-0"
                    >
                      Add Contact
                    </button>
                  </div>
                </form>

                <div className="divider"></div>

                {/* Mentors List */}
                <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                  {mentors.length > 0 ? (
                    mentors.map(m => (
                      <div key={m.id} className="flex justify-between items-center p-3 rounded-xl bg-white/5 border border-white/5 group">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-bold text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded uppercase">
                              {m.role}
                            </span>
                            <span className="text-xs font-bold text-slate-200">{m.name}</span>
                          </div>
                          <span className="text-[10.5px] text-slate-400 select-all block">
                            📞 {m.phone}
                          </span>
                        </div>
                        <button
                          onClick={() => handleDeleteMentor(m.id)}
                          aria-label="Remove contact"
                          className="text-slate-500 hover:text-red-400 transition-colors p-1 rounded-lg hover:bg-white/5 shrink-0 opacity-0 group-hover:opacity-100 focus:opacity-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-500 italic p-2 text-center">No trusted contacts added.</p>
                  )}
                </div>

              </div>

            </div>

          </div>
        )}

      </main>
    </div>
  );
}
