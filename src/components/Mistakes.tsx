/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  AlertTriangle, Trash2, CheckCircle, RefreshCw, Eye, Sparkles, 
  Target, ChevronRight, HelpCircle, Save, Check, Award
} from 'lucide-react';
import { api } from '../utils/api';
import { Mistake, Paper } from '../types';
import { motion, AnimatePresence } from 'motion/react';

export const Mistakes: React.FC = () => {
  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  const [papers, setPapers] = useState<Paper[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit notes state
  const [editingMistakeId, setEditingMistakeId] = useState<string | null>(null);
  const [editingNotes, setEditingNotes] = useState('');

  // Practice Quiz State
  const [quizMode, setQuizMode] = useState(false);
  const [quizStep, setQuizStep] = useState(0);
  const [showQuizSolution, setShowQuizSolution] = useState(false);
  const [scoreReport, setScoreReport] = useState<{ correct: number; total: number } | null>(null);

  // Notifications
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [mRes, pRes] = await Promise.all([
          api.getMistakes(),
          api.getPapers()
        ]);
        if (mRes.success) setMistakes(mRes.mistakes);
        if (pRes.success) setPapers(pRes.papers);
      } catch (err) {
        console.error('Failed to query mistakes log ledger:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [quizMode]);

  const handleResolveToggle = async (id: string, currentStatus: boolean) => {
    try {
      const res = await api.resolveMistake(id, !currentStatus);
      if (res.success) {
        setMistakes(mistakes.map(m => m.id === id ? { ...m, resolved: !currentStatus } : m));
        setStatusMsg(!currentStatus ? 'Mistake entry resolved and placed in review.' : 'Mistake reopened in active study logs.');
        setTimeout(() => setStatusMsg(''), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteMistake = async (id: string) => {
    try {
      const res = await api.deleteMistake(id);
      if (res.success) {
        setMistakes(mistakes.filter(m => m.id !== id));
        setStatusMsg('Mistake entry permanently cleared from profile database.');
        setTimeout(() => setStatusMsg(''), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateNotes = async (id: string) => {
    try {
      const res = await api.addMistake({
        ...mistakes.find(m => m.id === id)!,
        notes: editingNotes
      });
      // Refresh local mistake listing
      const latest = await api.getMistakes();
      if (latest.success) {
        setMistakes(latest.mistakes);
      }
      setEditingMistakeId(null);
      setStatusMsg('Revision notes snapshot cataloged into database.');
      setTimeout(() => setStatusMsg(''), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const activeMistakesList = mistakes.filter(m => !m.resolved);

  // Quiz Mode triggers
  const handleLaunchQuiz = () => {
    if (activeMistakesList.length === 0) return;
    setQuizStep(0);
    setShowQuizSolution(false);
    setScoreReport({ correct: 0, total: Math.min(5, activeMistakesList.length) });
    setQuizMode(true);
  };

  const handleCloseQuiz = () => {
    setQuizMode(false);
    setScoreReport(null);
  };

  const handleAnswerSelfReport = (gotCorrect: boolean) => {
    if (scoreReport) {
      setScoreReport({
        ...scoreReport,
        correct: scoreReport.correct + (gotCorrect ? 1 : 0)
      });
    }

    if (quizStep + 1 < (scoreReport?.total || 0)) {
      setQuizStep(quizStep + 1);
      setShowQuizSolution(false);
    } else {
      setQuizStep(-1); // Finished screen
    }
  };

  return (
    <div className="space-y-8 select-none text-left">
      
      {/* Toast status alert logs */}
      {statusMsg && (
        <div className="fixed top-24 left-1/2 transform -translate-x-1/2 bg-[#141927] border border-secondary/25 text-primary py-2 px-6 rounded-lg font-label-sm text-xs shadow-xl z-50 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary animate-pulse" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* QUIZ PRACTICE MODAL POPUP */}
      <AnimatePresence>
        {quizMode && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-6 z-50 select-none">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#0D1018] border border-white/5 rounded-2xl max-w-2xl w-full p-8 max-h-[90vh] overflow-y-auto relative shadow-2xl flex flex-col justify-between"
            >
              
              {/* Quiz Header layout */}
              <div className="flex justify-between items-center pb-4 border-b border-white/5 mb-6">
                <div className="flex items-center gap-2 font-label-sm text-[10px] text-primary uppercase tracking-widest font-mono">
                  <Target className="w-4 h-4 text-primary" />
                  <span>Mistakes Practice test</span>
                </div>
                <button 
                  onClick={handleCloseQuiz}
                  className="text-on-surface-variant hover:text-white font-bold font-label-sm text-xs uppercase cursor-pointer"
                >
                  Exit Arena
                </button>
              </div>

              {/* Dynamic steps renderer */}
              {quizStep !== -1 && scoreReport ? (
                /* Step A: Attempt question */
                <div className="space-y-6 flex-1 flex flex-col justify-between">
                  <div className="space-y-3">
                    <span className="font-label-sm text-[9px] text-[#bcc9cd]/80 bg-white/5 px-2 py-0.5 rounded font-mono">
                      Question {quizStep + 1} of {scoreReport.total}
                    </span>
                    <h4 className="font-headline-lg-mobile text-sm font-semibold text-primary">
                      {activeMistakesList[quizStep].questionId}
                    </h4>
                    <p className="text-on-surface text-sm leading-loose font-sans bg-black/20 border border-white/5 p-4 rounded-lg">
                      {activeMistakesList[quizStep].questionText}
                    </p>

                    {/* Solutions collapse state */}
                    {showQuizSolution && (
                      <div className="bg-secondary/5 rounded-xl border border-secondary/15 p-5 animate-fade-in mt-4 space-y-2">
                        <span className="font-label-sm text-[8px] text-secondary uppercase tracking-widest block font-bold">Solutions Guide</span>
                        <p className="text-on-surface-variant text-xs leading-loose font-mono">
                          Review your incorrect notes snapshot: {activeMistakesList[quizStep].notes || 'None saved yet.'}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="pt-8 border-t border-white/5 flex gap-4 items-center justify-between">
                    {!showQuizSolution ? (
                      <button 
                        onClick={() => setShowQuizSolution(true)}
                        className="px-6 py-2.5 bg-primary text-black font-semibold font-label-sm text-[10px] uppercase tracking-wider rounded-lg cursor-pointer"
                      >
                        Check Model Solved Answer
                      </button>
                    ) : (
                      <div className="flex items-center gap-3 w-full">
                        <span className="text-xs text-on-surface-variant font-medium mr-4">Did you answer correctly?</span>
                        <button 
                          onClick={() => handleAnswerSelfReport(true)}
                          className="px-5 py-2.5 bg-secondary text-black font-semibold font-label-sm text-[10px] uppercase tracking-widest rounded-lg cursor-pointer"
                        >
                          Yes, Solved core
                        </button>
                        <button 
                          onClick={() => handleAnswerSelfReport(false)}
                          className="px-5 py-2.5 bg-error text-white font-semibold font-label-sm text-[10px] uppercase tracking-widest rounded-lg cursor-pointer"
                        >
                          No, Still wrong
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                /* Step B: Finished quiz aggregates screen */
                <div className="text-center py-6 space-y-6">
                  <div className="w-16 h-16 rounded-full bg-secondary/10 border border-secondary/20 flex items-center justify-center mx-auto text-secondary mb-4">
                    <Award className="w-6 h-6 text-secondary" />
                  </div>
                  <h4 className="font-headline-lg text-md font-bold text-on-surface">Mistakes Review test Complete!</h4>
                  <p className="font-body-md text-xs text-on-surface-variant max-w-sm mx-auto leading-relaxed">
                    You score is <span className="font-bold text-success select-text">{scoreReport?.correct} / {scoreReport?.total}</span>. Your mistakes logs are updated to focus on remaining weak areas.
                  </p>
                  
                  <button 
                    onClick={handleCloseQuiz}
                    className="px-8 py-3 bg-secondary text-black font-semibold font-label-sm text-[10px] uppercase tracking-wider rounded-lg cursor-pointer"
                  >
                    Done Workspace Arena
                  </button>
                </div>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* HEADER ACTION AREA */}
      <section className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <h2 className="font-headline-lg text-lg font-bold text-on-surface">Your CB Mistakes Log</h2>
          <p className="font-body-md text-xs text-on-surface-variant mt-1 leading-relaxed">
            PaperGrid tracks and indexes your flagged weaknesses. Solved mistakes are separated in review for revision accuracy.
          </p>
        </div>

        {activeMistakesList.length > 0 && (
          <button 
            id="mistakes-launch-quiz-btn"
            onClick={handleLaunchQuiz}
            className="px-6 py-2.5 bg-[#141927] text-[#7C83FF] hover:bg-[#7C83FF]/15 border border-[#7C83FF]/30 font-label-sm text-[10px] uppercase tracking-widest rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer shadow-[0_0_15px_rgba(124,131,255,0.08)]"
          >
            <RefreshCw className="w-4 h-4 text-[#7C83FF]" />
            Generate Mistakes Review Test
          </button>
        )}
      </section>

      {/* DETAILED LEDGER GRID */}
      <section className="space-y-4">
        {loading ? (
          <div className="h-44 flex items-center justify-center font-label-sm text-xs text-on-surface-variant uppercase tracking-widest animate-pulse">
            Processing flaws tracker indexes...
          </div>
        ) : mistakes.length === 0 ? (
          <div className="bg-[#101014]/40 border border-dashed border-white/5 p-12 text-center rounded-xl font-label-sm text-xs text-[#bcc9cd] leading-loose">
            No logged mistakes stored in PaperGrid! Maintain this accuracy during your next past exams.
          </div>
        ) : (
          <div className="space-y-4">
            {mistakes.map((mistake) => {
              const matchedPaper = papers.find(p => p.id === mistake.paperId);
              const isEditing = editingMistakeId === mistake.id;

              return (
                <div 
                  id={`mistake-log-${mistake.id}`}
                  key={mistake.id}
                  className={`bg-[#101014] border rounded-xl overflow-hidden shadow-md flex flex-col md:flex-row ${mistake.resolved ? 'border-success/15 bg-success/[0.01]' : 'border-white/5'}`}
                >
                  
                  {/* Left Metadata index flag panel */}
                  <div className={`md:w-64 border-b md:border-b-0 md:border-r p-6 shrink-0 flex flex-col justify-between ${mistake.resolved ? 'border-success/10 bg-success/[0.01]' : 'border-white/5 bg-[#141927]/10'}`}>
                    <div className="space-y-2">
                      <span className="font-label-sm text-[8px] text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded uppercase font-bold w-max block">
                        {mistake.questionId}
                      </span>
                      <h4 className="font-headline-lg-mobile text-xs font-semibold text-on-surface line-clamp-1">
                        {matchedPaper?.subjectId.toUpperCase() || 'SUBJECT CORE'} EXAM
                      </h4>
                      <p className="font-label-sm text-[8px] font-mono text-[#bcc9cd] leading-none text-left">
                        {matchedPaper?.title || 'Unknown CBSE Exam'}
                      </p>
                    </div>

                    <div className="pt-6">
                      <span className="font-label-sm text-[8px] text-on-surface-variant uppercase tracking-wider block">Weak Subject Topic:</span>
                      <span className="font-label-sm text-[9px] text-[#bcc9cd] font-semibold mt-1 block">
                        {mistake.weakTopic || 'General Calculus'}
                      </span>
                    </div>
                  </div>

                  {/* Core Notes content */}
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Mistaking context texts */}
                      <p className="text-on-surface text-xs font-sans italic leading-relaxed text-left border-l-2 border-white/10 pl-3">
                        "{mistake.questionText}"
                      </p>

                      {/* Display or edit review snapshots notes */}
                      <div className="mt-4">
                        <label className="font-label-sm text-[8px] text-on-surface-variant uppercase tracking-wider block select-none mb-1">Your Revision Notes:</label>
                        {isEditing ? (
                          <div className="flex gap-2">
                            <input 
                              type="text"
                              value={editingNotes}
                              onChange={(e) => setEditingNotes(e.target.value)}
                              className="flex-1 bg-black/40 border border-white/10 rounded p-1.5 text-xs text-on-surface font-sans"
                            />
                            <button
                              onClick={() => handleUpdateNotes(mistake.id)}
                              className="bg-secondary text-black font-label-sm text-[10px] uppercase font-bold p-1.5 rounded cursor-pointer"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingMistakeId(null)}
                              className="bg-transparent text-on-surface p-1.5 text-xs"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="group flex items-baseline gap-2">
                            <p className="text-on-surface text-xs font-mono select-text bg-[#050505]/30 border border-white/5 px-2.5 py-1.5 rounded w-full">
                              {mistake.notes || 'No specific notes saved.'}
                            </p>
                            <button 
                              onClick={() => {
                                setEditingMistakeId(mistake.id);
                                setEditingNotes(mistake.notes);
                              }}
                              className="text-[9px] text-primary hover:underline shrink-0 p-1 font-label-sm"
                            >
                              Edit Notes
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Interactive Log controllers actions */}
                    <div className="pt-6 border-t border-white/5 flex flex-wrap gap-4 items-center justify-between mt-6">
                      <p className="font-label-sm text-[8px] text-[#bcc9cd]/50 uppercase font-mono">
                        Logged on {new Date(mistake.createdAt).toLocaleDateString()}
                      </p>

                      <div className="flex gap-3">
                        <button
                          onClick={() => handleResolveToggle(mistake.id, mistake.resolved)}
                          className={`px-4 py-1.5 rounded-lg border font-label-sm text-[9px] uppercase tracking-widest flex items-center gap-1.5 transition-all cursor-pointer ${mistake.resolved ? 'bg-success/15 border-success/30 text-success' : 'border-white/5 text-on-surface-variant hover:text-on-surface'}`}
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>{mistake.resolved ? 'Mark unresolved' : 'Mark mistakes resolved'}</span>
                        </button>

                        <button
                          onClick={() => handleDeleteMistake(mistake.id)}
                          className="p-1.5 rounded border border-white/5 hover:border-error/20 hover:text-error text-on-surface-variant transition-all cursor-pointer"
                          title="Purge Mistakes logged entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                  </div>

                </div>
              );
            })}
          </div>
        )}
      </section>

    </div>
  );
};
