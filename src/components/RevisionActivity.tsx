/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { RefreshCw, CheckCircle, Clock, Calendar, Database, Trophy, Activity } from 'lucide-react';
import { api } from '../utils/api';
import { RevisionActivity, Paper } from '../types';

export const RevisionActivityComponent: React.FC = () => {
  const [activities, setActivities] = useState<(RevisionActivity & { paper: Paper | null })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const res = await api.getActivities();
        if (res.success) {
          // Sort by timestamp descending
          const sorted = res.activities.sort((a, b) => 
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
          );
          setActivities(sorted);
        }
      } catch (err) {
        console.error('Failed to query revision activity history logs:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className="space-y-8 select-none text-left">
      <div>
        <h2 className="font-headline-lg text-lg font-bold text-on-surface">Your Revision logs history</h2>
        <p className="font-body-md text-xs text-on-surface-variant mt-1">
          PaperGrid auto-registers and locks completed times, milestone test results, and reading progress values to your profile.
        </p>
      </div>

      <section className="space-y-6">
        {loading ? (
          <div className="h-44 flex items-center justify-center font-label-sm text-xs text-on-surface-variant uppercase tracking-widest animate-pulse">
            Querying activity logs...
          </div>
        ) : activities.length === 0 ? (
          <div className="bg-[#101014]/40 border border-dashed border-white/5 p-12 text-center rounded-xl font-label-sm text-xs text-on-surface-variant">
            No activity registries logged. Open any CBSE past paper from the directory to start tracking.
          </div>
        ) : (
          <div className="relative border-l border-white/5 pl-8 ml-4 space-y-8">
            {activities.map((act) => {
              const hasPaper = !!act.paper;
              const isFinished = act.completed || act.progress >= 100;

              return (
                <div key={act.id} className="relative group">
                  
                  {/* Visual timeline node anchor */}
                  <span className={`absolute -left-[41px] top-1.5 w-6 h-6 rounded-full border flex items-center justify-center bg-[#050505] z-10 ${isFinished ? 'border-secondary text-secondary' : 'border-primary text-primary'}`}>
                    {isFinished ? (
                      <Trophy className="w-3 h-3 text-secondary" />
                    ) : (
                      <Activity className="w-3 h-3 text-primary animate-pulse" />
                    )}
                  </span>

                  {/* Activity log details */}
                  <div className="bg-[#101014] border border-white/5 hover:border-white/10 rounded-xl p-6 transition-all duration-300 max-w-2xl shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-3">
                      <div>
                        <span className="font-label-sm text-[8px] text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded uppercase font-semibold">
                          CBSE Grade {hasPaper ? act.paper?.class : '12'} • {hasPaper ? act.paper?.stream : 'General'}
                        </span>
                        <h4 className="font-headline-lg-mobile text-sm font-semibold text-[#F5F1EA] mt-1.5 leading-snug">
                          {hasPaper ? act.paper?.title : 'CBSE Revision Module'}
                        </h4>
                      </div>
                      
                      <div className="flex items-center gap-1.5 text-on-surface-variant font-label-sm text-[9px] font-mono select-none">
                        <Calendar className="w-3.5 h-3.5 select-none text-on-surface-variant" />
                        <span>{new Date(act.timestamp).toLocaleDateString()} at {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>

                    <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      
                      {/* Left progression */}
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs text-[#bcc9cd] font-semibold leading-none">
                          {isFinished ? (
                            <>
                              <CheckCircle className="w-4 h-4 text-secondary shrink-0" />
                              <span>Completed Revision test milestone</span>
                            </>
                          ) : (
                            <>
                              <Clock className="w-4 h-4 text-primary shrink-0 animate-pulse" />
                              <span>Reading progress: {act.progress}%</span>
                            </>
                          )}
                        </div>
                        
                        {!isFinished && (
                          <div className="w-44 h-1.5 bg-black/40 rounded-full overflow-hidden select-none">
                            <div className="h-full bg-primary" style={{ width: `${act.progress}%` }} />
                          </div>
                        )}
                      </div>

                      {/* Right metadata logs */}
                      <div className="space-y-1 sm:text-right font-label-sm text-[9px] text-on-surface-variant uppercase font-semibold tracking-wider select-none">
                        {act.score !== undefined && (
                          <div className="text-secondary text-xs">Self evaluated score: <span className="font-bold select-text">{act.score} / 100</span></div>
                        )}
                        <div>Time logged in session: <span className="text-on-surface font-bold">{act.timeSpent || 12} mins</span></div>
                        <div>Document: <span className="text-on-surface font-mono text-[8px] font-bold">{hasPaper ? act.paper?.set : 'Custom set'}</span></div>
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
export default RevisionActivityComponent;
