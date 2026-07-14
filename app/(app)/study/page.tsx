'use client';

import { useState, useEffect } from 'react';
import { Container } from '@/components/ui/container';
import { Button } from '@/components/ui/button';
import { Play, Square, Pause, AlertCircle, Award } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { useRouter } from 'next/navigation';

interface Subject {
  id: string;
  name: string;
  topics: {
    id: string;
    title: string;
  }[];
}

export default function StudyPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [selectedTopicId, setSelectedTopicId] = useState('');
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [startTime, setStartTime] = useState<string | null>(null);
  
  // Rating Modal state
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [focusScore, setFocusScore] = useState(80);
  const [productivityScore, setProductivityScore] = useState(80);
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const { toast } = useToast();
  const router = useRouter();

  // Fetch subjects and topics
  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const response = await fetch('/api/subjects');
        if (response.ok) {
          const data = await response.json();
          setSubjects(data.data || []);
        }
      } catch (error) {
        console.error('Failed to load subjects:', error);
      }
    };
    fetchSubjects();
  }, []);

  // Timer interval
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isTimerRunning && !isPaused) {
      interval = setInterval(() => {
        setSeconds(prev => prev + 1);
      }, 1000);
    } else if (interval) {
      clearInterval(interval);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, isPaused]);

  const handleStart = () => {
    if (!selectedSubjectId || !selectedTopicId) {
      toast({
        title: 'Selection required',
        description: 'Please select a subject and a topic to start your study session.',
        variant: 'destructive',
      });
      return;
    }
    setStartTime(new Date().toISOString());
    setSeconds(0);
    setIsTimerRunning(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    setIsPaused(prev => !prev);
  };

  const handleStop = () => {
    setIsTimerRunning(false);
    setShowRatingModal(true);
  };

  const handleSaveSession = async () => {
    if (!startTime) return;
    setIsSaving(true);

    try {
      const response = await fetch('/api/study-sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subjectId: selectedSubjectId,
          topicId: selectedTopicId,
          startTime: startTime,
          endTime: new Date().toISOString(),
          duration: seconds,
          focusScore,
          productivityScore,
          notes,
        }),
      });

      if (response.ok) {
        toast({
          title: 'Session recorded!',
          description: `Great job! You studied for ${formatTime(seconds)}.`,
        });
        router.push('/dashboard');
      } else {
        throw new Error('Failed to save session');
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to record your study session. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
      setShowRatingModal(false);
    }
  };

  const formatTime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return [
      hrs.toString().padStart(2, '0'),
      mins.toString().padStart(2, '0'),
      secs.toString().padStart(2, '0'),
    ].join(':');
  };

  const selectedSubject = subjects.find(s => s.id === selectedSubjectId);

  return (
    <Container className="py-8 max-w-2xl text-center">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Study Timer</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">
          Track your focus and progress using space repetition sessions.
        </p>
      </div>

      {!isTimerRunning && !showRatingModal ? (
        <div className="bg-white dark:bg-slate-800 rounded-xl p-8 border border-slate-200 dark:border-slate-700 shadow-sm space-y-6 text-left">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Start a Study Session</h2>

          {/* Subject Dropdown */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Select Subject</label>
            <select
              value={selectedSubjectId}
              onChange={e => {
                setSelectedSubjectId(e.target.value);
                setSelectedTopicId('');
              }}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">-- Choose Subject --</option>
              {subjects.map(s => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* Topic Dropdown */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Select Topic</label>
            <select
              value={selectedTopicId}
              onChange={e => setSelectedTopicId(e.target.value)}
              disabled={!selectedSubjectId}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            >
              <option value="">-- Choose Topic --</option>
              {selectedSubject?.topics.map(t => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>

          <Button onClick={handleStart} className="w-full py-6 mt-4 gap-2 text-base font-semibold">
            <Play className="w-5 h-5 fill-current" />
            Start Focusing
          </Button>
        </div>
      ) : isTimerRunning ? (
        <div className="bg-white dark:bg-slate-800 rounded-xl p-12 border border-slate-200 dark:border-slate-700 shadow-sm space-y-8 flex flex-col items-center">
          <div className="space-y-1">
            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Studying</p>
            <p className="text-xl font-bold text-slate-800 dark:text-white">
              {selectedSubject?.name} &rsaquo; {selectedSubject?.topics.find(t => t.id === selectedTopicId)?.title}
            </p>
          </div>

          {/* Ticking Timer Display */}
          <div className="text-6xl font-mono font-bold text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-900/50 px-8 py-6 rounded-2xl border border-slate-100 dark:border-slate-800 tracking-wider">
            {formatTime(seconds)}
          </div>

          {/* Controls */}
          <div className="flex gap-4">
            <Button variant="outline" onClick={handlePause} className="w-32 py-5 text-sm gap-2">
              <Pause className="w-4 h-4" />
              {isPaused ? 'Resume' : 'Pause'}
            </Button>
            <Button variant="destructive" onClick={handleStop} className="w-32 py-5 text-sm gap-2">
              <Square className="w-4 h-4 fill-current" />
              Stop
            </Button>
          </div>
        </div>
      ) : (
        /* Rating Modal */
        <div className="bg-white dark:bg-slate-800 rounded-xl p-8 border border-slate-200 dark:border-slate-700 shadow-sm space-y-6 text-left">
          <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
            <Award className="w-6 h-6" />
            <h2 className="text-xl font-bold">Session Finished!</h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            You studied for **{formatTime(seconds)}**. Rate your focus and productivity during this session to log it in your analytics.
          </p>

          {/* Focus Score */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-300">Focus Score</span>
              <span className="font-bold text-blue-600">{focusScore}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={focusScore}
              onChange={e => setFocusScore(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>

          {/* Productivity Score */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-300">Productivity Score</span>
              <span className="font-bold text-green-600">{productivityScore}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={productivityScore}
              onChange={e => setProductivityScore(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-green-600"
            />
          </div>

          {/* Optional Notes */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Notes (Optional)</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="What did you learn? Any difficulty?"
              rows={3}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex gap-4">
            <Button onClick={handleSaveSession} disabled={isSaving} className="flex-1 py-5 font-semibold">
              {isSaving ? 'Saving...' : 'Log Session'}
            </Button>
            <Button variant="ghost" onClick={() => setShowRatingModal(false)} className="flex-1 py-5">
              Discard
            </Button>
          </div>
        </div>
      )}
    </Container>
  );
}
