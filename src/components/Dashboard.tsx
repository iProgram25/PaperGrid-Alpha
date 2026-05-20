/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Sparkles, Award, Play, CheckCircle, Bookmark, AlertTriangle, 
  ChevronRight, Calendar, BookOpen, Clock, Activity, BarChart
} from 'lucide-react';
import { api } from '../utils/api';
import { User, Paper, SavedPaper, Mistake, RevisionActivity } from '../types';
import { motion } from 'motion/react';

interface DashboardProps {
  currentUser: User | null;
  onOpenPaper: (id: string) => void;
  onNavigateView: (view: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ currentUser, onOpenPaper, onNavigateView }) => {
  const [activities, setActivities] = useState<(RevisionActivity & { paper: Paper | null })[]>([]);
  const [savedPapers, setSavedPapers] = useState<Paper[]>([]);
  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [actRes, saveRes, mistakeRes] = await Promise.all([
          api.getActivities(),
          api.getSavedPapers(),
          api.getMistakes()
        ]);
        
        if (actRes.success) setActivities(actRes.activities);
        if (saveRes.success) setSavedPapers(saveRes.papers);
        if (mistakeRes.success) setMistakes(mistakeRes.mistakes);
      } catch (err) {
        console.error('Failed to load dashboard parameters:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[500px]">
        <div className="text-center space-y-4">
          <Activity className="w-12 h-12 text-primary animate-spin mx-auto" />
          <p className="font-label-sm text-xs text-on-surface-variant uppercase tracking-widest">Loading Workspace Profile...</p>
        </div>
      </div>
    );
  }

  // Calculate metrics
  const activeMistakesCount = mistakes.filter(m => !m.resolved).length;
  
  // Custom mock accuracy values for our lines graph
  const weeklyAccuracyValues = [72, 74, 73, 76, 78.5];
  const maxVal = Math.max(...weeklyAccuracyValues);
  const minVal = Math.min(...weeklyAccuracyValues);

  return (
    <div className="space-y-12">
      {/* Welcome Hero Banner */}
      <section className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#0B0B0F] to-[#141927]/60 border border-white/5 py-16 px-8 md:px-12 select-none shadow-[y-20px_blur-40px_rgba(0,0,0,0.5)]">
        {/* Subtle ambient blur glow spot */}
        <div className="absolute top-0 right-1/4 w-[300px] h-[300px] bg-gradient-to-br from-primary/10 to-secondary/10 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="flex flex-col md:flex-row justify-between items-center gap-8 relative z-10">
          <div className="max-w-2xl text-left">
            <span className="font-label-sm text-[10px] text-primary uppercase tracking-widest mb-4 inline-block flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-primary animate-pulse" />
              Workspace Session Active
            </span>
            <h2 className="font-display-lg text-display-lg font-bold text-[#F5F1EA] mb-4 leading-tight">
              Welcome back, <span className="text-primary">{currentUser?.name || 'Alex'}</span>.<br />Let's crush your revision.
            </h2>
            <p className="font-body-md text-sm text-on-surface-variant mb-8 max-w-lg leading-relaxed">
              Your academic focus ratio is up 12% this week. Continue reviewing your weak chapters to boost your board examination readiness metrics.
            </p>
            <button 
              id="dash-resume-last-btn"
              onClick={() => {
                if (activities.length > 0 && activities[0].paperId) {
                  onOpenPaper(activities[0].paperId);
                } else {
                  onNavigateView('past-papers');
                }
              }}
              className="bg-primary text-black font-semibold font-label-sm text-[10px] uppercase tracking-wider px-6 py-3 rounded-lg hover:scale-95 transition-transform cursor-pointer shadow-[0_0_20px_rgba(111,225,255,0.2)]"
            >
              Resume Last Paper
            </button>
          </div>

          {/* Readiness Dial Visualizer Component */}
          <div className="w-48 h-48 rounded-full border border-white/5 flex items-center justify-center bg-black/40 backdrop-blur-sm relative shadow-inner">
            <svg className="absolute w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle 
                cx="50" cy="50" r="42" 
                stroke="rgba(255,255,255,0.02)" 
                strokeWidth="6" 
                fill="transparent" 
              />
              <circle 
                cx="50" cy="50" r="42" 
                stroke="#6fe1ff" 
                strokeWidth="6" 
                fill="transparent" 
                strokeDasharray="263" 
                strokeDashoffset={263 - (263 * 84) / 100}
                strokeLinecap="round" 
              />
            </svg>
            <div className="text-center font-bold">
              <div className="font-display-lg text-[36px] text-primary select-text">84%</div>
              <div className="font-label-sm text-[8px] text-on-surface-variant uppercase tracking-widest mt-1">Readiness Ratio</div>
            </div>
          </div>
        </div>

        {/* Math Blueprint watermarks */}
        <div className="absolute inset-0 opacity-[0.02] pointer-events-none select-none" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
      </section>

      {/* QUICK METRICS PANEL */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Metric 1 - Questions Completed */}
        <div className="bg-[#101014] border border-white/5 rounded-xl p-6 relative overflow-hidden group select-none">
          <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-primary/5 rounded-full blur-xl group-hover:bg-primary/10 transition-all" />
          <div className="flex justify-between items-start mb-6">
            <span className="font-label-sm text-[9px] text-on-surface-variant uppercase tracking-widest">Questions Attempted</span>
            <Activity className="w-4 h-4 text-primary/40" />
          </div>
          <div>
            <div className="font-headline-lg text-[32px] font-bold text-on-surface">1,248</div>
            <div className="flex items-center gap-1.5 font-label-sm text-[9px] text-primary font-semibold mt-1">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              +142 this week
            </div>
          </div>
        </div>

        {/* Metric 2 - Global Accuracy */}
        <div className="bg-[#101014] border border-white/5 rounded-xl p-6 relative overflow-hidden group select-none">
          <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-secondary/5 rounded-full blur-xl group-hover:bg-secondary/10 transition-all" />
          <div className="flex justify-between items-start mb-6">
            <span className="font-label-sm text-[9px] text-on-surface-variant uppercase tracking-widest">Global Accuracy</span>
            <Award className="w-4 h-4 text-secondary/40" />
          </div>
          <div>
            <div className="font-headline-lg text-[32px] font-bold text-on-surface">78.5%</div>
            <div className="flex items-center gap-1.5 font-label-sm text-[9px] text-secondary font-semibold mt-1">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
              +2.1% from last month
            </div>
          </div>
        </div>

        {/* Metric 3 - Papers Completed */}
        <div className="bg-[#101014] border border-white/5 rounded-xl p-6 relative overflow-hidden group select-none">
          <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-primary/5 rounded-full blur-xl group-hover:bg-primary/10 transition-all" />
          <div className="flex justify-between items-start mb-6">
            <span className="font-label-sm text-[9px] text-on-surface-variant uppercase tracking-widest">Papers Completed</span>
            <CheckCircle className="w-4 h-4 text-primary/40" />
          </div>
          <div>
            <div className="font-headline-lg text-[32px] font-bold text-on-surface">34</div>
            <div className="flex items-center gap-1.5 font-label-sm text-[9px] text-on-surface-variant mt-1 font-mono">
              Last closed 2 hrs ago
            </div>
          </div>
        </div>

      </section>

      {/* TWO COLUMN CONTENT FLOW */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-left">
        
        {/* Main Column (Span 2) */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          
          {/* Complete 2014-2025 Board Archive Entrance Banner */}
          <section className="bg-[#101014] border border-white/5 rounded-2xl p-8 relative overflow-hidden group select-none">
            <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-primary/5 to-transparent pointer-events-none" />
            <div className="relative z-10 flex flex-col sm:flex-row justify-between sm:items-center gap-6">
              <div>
                <span className="font-label-sm text-[9px] text-secondary uppercase tracking-widest mb-1.5 inline-block">The Vault</span>
                <h3 className="font-headline-lg text-[22px] font-bold text-[#F5F1EA]">2014-2025 CBSE Archive</h3>
                <p className="font-body-md text-xs text-on-surface-variant max-w-sm mt-1 leading-relaxed">
                  Access the complete collection of past board exams, board examination trends charts, and subject papers.
                </p>
              </div>
              <button 
                id="dash-browse-vault-btn"
                onClick={() => onNavigateView('past-papers')}
                className="px-5 py-2.5 bg-transparent border border-white/10 hover:border-white/20 text-primary font-label-sm text-[10px] uppercase tracking-widest rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                Browse Vault
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </section>

          {/* Recent active revision streams */}
          <section className="space-y-4">
            <div className="flex justify-between items-end">
              <div>
                <h4 className="font-headline-lg text-lg font-bold text-on-surface">Recent Active Sessions</h4>
                <p className="font-body-md text-xs text-on-surface-variant">Continue your scheduled studies.</p>
              </div>
              <button 
                onClick={() => onNavigateView('revision-activity')}
                className="font-label-sm text-[9px] text-primary hover:text-white uppercase tracking-widest flex items-center gap-1 cursor-pointer"
              >
                Full Activity history
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-3">
              {activities.length === 0 ? (
                <div className="bg-[#101014]/40 border border-dashed border-white/5 p-8 text-center rounded-xl font-label-sm text-xs text-on-surface-variant select-none">
                  No active revision processes. Start by selecting past papers.
                </div>
              ) : (
                activities.slice(0, 3).map((act) => {
                  const hasMeta = !!act.paper;
                  const isFinished = act.completed || act.progress >= 100;
                  
                  return (
                    <div 
                      key={act.id}
                      className="bg-[#101014] hover:bg-[#141927]/30 border border-white/5 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-xs font-semibold ${isFinished ? 'bg-secondary/10 text-secondary border border-secondary/20' : 'bg-primary/10 text-primary border border-primary/20'}`}>
                          {hasMeta ? String(act.paper?.subjectId).substring(0, 2).toUpperCase() : 'CB'}
                        </div>
                        <div>
                          <h5 className="font-headline-lg-mobile text-xs font-semibold text-on-surface">
                            {hasMeta ? act.paper?.title : 'CBSE Assignment File'}
                          </h5>
                          <span className="font-label-sm text-[8px] text-on-surface-variant uppercase tracking-wider block mt-0.5 select-none">
                            {hasMeta ? `${act.paper?.year} • ${act.paper?.set} • ${act.paper?.difficulty}` : 'General Reference'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-6 justify-between sm:justify-end">
                        <div className="text-left sm:text-right">
                          <div className="font-label-sm text-[9px] text-[#bcc9cd] flex items-center gap-1.5">
                            {isFinished ? (
                              <>
                                <CheckCircle className="w-3.5 h-3.5 text-secondary" />
                                <span>Completed Logs {act.score ? `(Score: ${act.score}/100)` : ''}</span>
                              </>
                            ) : (
                              <>
                                <Clock className="w-3.5 h-3.5 text-primary" />
                                <span>In Progress ({act.progress}%)</span>
                              </>
                            )}
                          </div>
                          {!isFinished && (
                            <div className="w-24 h-1.5 bg-black/40 rounded-full mt-1.5 overflow-hidden select-none">
                              <div className="h-full bg-primary" style={{ width: `${act.progress}%` }} />
                            </div>
                          )}
                        </div>

                        <button 
                          onClick={() => onOpenPaper(act.paperId)}
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${isFinished ? 'bg-secondary/10 hover:bg-secondary/20 text-secondary' : 'bg-primary text-black hover:scale-105'}`}
                          title="Open PDF Paper workspace"
                        >
                          <Play className={`w-3.5 h-3.5 ${isFinished ? '' : 'fill-current'}`} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

        </div>

        {/* Right Column Layout */}
        <div className="flex flex-col gap-8">
          
          {/* Saved Papers Preview Module */}
          <section className="bg-[#101014] border border-white/5 rounded-2xl p-6 h-[280px] flex flex-col relative select-none">
            <div className="flex justify-between items-center mb-6">
              <h4 className="font-headline-lg text-sm font-bold text-on-surface uppercase tracking-wider flex items-center gap-1.5">
                <Bookmark className="w-4 h-4 text-primary fill-current" />
                Saved for Later
              </h4>
              <span className="font-mono font-bold text-xs text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded">
                0{savedPapers.length}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              {savedPapers.length === 0 ? (
                <div className="h-full flex items-center justify-center text-center p-4">
                  <p className="font-label-sm text-[10px] text-on-surface-variant uppercase leading-relaxed">Saved paper booklists empty.</p>
                </div>
              ) : (
                savedPapers.map(paper => (
                  <div 
                    key={paper.id}
                    onClick={() => onOpenPaper(paper.id)}
                    className="flex gap-3 group cursor-pointer"
                  >
                    <div className="w-1 bg-[#1c1b1b] rounded-full group-hover:bg-primary transition-colors" />
                    <div className="truncate min-w-0">
                      <h5 className="font-body-md text-xs font-medium text-on-surface group-hover:text-primary transition-colors truncate">{paper.title}</h5>
                      <span className="font-label-sm text-[8px] text-on-surface-variant uppercase mt-0.5 tracking-wider font-mono block">Registered {paper.year}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <button 
              onClick={() => onNavigateView('saved-papers')}
              className="mt-4 w-full bg-[#1c1b1b] hover:bg-[#201f1f] text-on-surface border border-white/5 py-2 rounded-lg font-label-sm text-[9px] uppercase tracking-widest transition-colors cursor-pointer"
            >
              View Saved Library
            </button>
          </section>

          {/* Quick Mistakes Log practices */}
          <section className="bg-[#101014] border border-white/5 rounded-2xl p-6 flex flex-col items-center justify-center text-center relative select-none">
            <div className="w-12 h-12 rounded-full bg-[#1c1b1b] border border-white/5 flex items-center justify-center mb-4 text-on-surface-variant">
              <AlertTriangle className={`w-5 h-5 ${activeMistakesCount > 0 ? 'text-error animate-bounce' : 'text-primary'}`} />
            </div>
            
            <h4 className="font-headline-lg text-sm font-bold text-on-surface">Mistakes Track Review</h4>
            <p className="font-body-md text-xs text-on-surface-variant max-w-[200px] mt-1.5 leading-relaxed">
              {activeMistakesCount > 0 
                ? `You have logged ${activeMistakesCount} active mistakes to revisit in your log.`
                : 'Pristine stats! No active mistakes waiting for solution review.'}
            </p>

            <button 
              onClick={() => onNavigateView('mistakes')}
              className="mt-6 w-full bg-[#141927] hover:bg-[#1a2134] text-secondary border border-[#7C83FF]/30 py-2.5 rounded-lg font-label-sm text-[9px] uppercase tracking-widest transition-colors cursor-pointer"
            >
              Analyze Mistakes Logs
            </button>
          </section>

        </div>

      </div>

    </div>
  );
};
