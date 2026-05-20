/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { SideBar } from './components/SideBar';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { PastPapers } from './components/PastPapers';
import { Subjects } from './components/Subjects';
import { Mistakes } from './components/Mistakes';
import { RevisionActivityComponent } from './components/RevisionActivity';
import { AdminCenter } from './components/AdminCenter';
import { PDFWorkspace } from './components/PDFWorkspace';
import { api } from './utils/api';
import { auth } from './utils/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { User } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, AlertCircle, HelpCircle, Save, Check, Key, Mail, UserCheck, ShieldCheck } from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<string>('home');
  const [selectedPaperId, setSelectedPaperId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Auth Form State
  const [isSignUp, setIsSignUp] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authName, setAuthName] = useState('');
  const [authRole, setAuthRole] = useState<'student' | 'admin'>('student');
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');

  // Mistakes Log Trigger Details Modal State 
  const [triggerMistakeModal, setTriggerMistakeModal] = useState<{
    active: boolean;
    questionId: string;
    questionText: string;
    notes: string;
    weakTopic: string;
  }>({
    active: false,
    questionId: '',
    questionText: '',
    notes: '',
    weakTopic: ''
  });

  const [notification, setNotification] = useState('');

  useEffect(() => {
    let active = true;
    
    async function checkDirectActiveSession() {
      try {
        const res = await api.getCurrentUser();
        if (active && res.success && res.user) {
          setCurrentUser(res.user);
          if (res.user.role === 'admin') {
            setCurrentView('manage-archive');
          } else {
            setCurrentView('home');
          }
        }
      } catch (err) {
        console.warn("Direct active session lookup deferred:", err);
      } finally {
        if (active) setLoading(false);
      }
    }

    // Standard secure persistent observer pattern
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        try {
          const res = await api.getCurrentUser();
          if (active && res.success && res.user) {
            setCurrentUser(res.user);
            if (res.user.role === 'admin') {
              setCurrentView('manage-archive');
            } else {
              setCurrentView('home');
            }
          }
        } catch (err) {
          console.error("Profile sync fail:", err);
        }
        if (active) setLoading(false);
      } else {
        // Only reset if no local session fallback is currently tracked in localStorage
        const cachedId = localStorage.getItem('papergrid_user_id');
        if (!cachedId || cachedId === 'visitor-uid') {
          if (active) {
            setCurrentUser(null);
            setLoading(false);
          }
        } else {
          // Attempt to load the localStorage user
          await checkDirectActiveSession();
        }
      }
    });

    // Check immediate session on mount in case onAuthStateChanged takes time or defaults to null
    checkDirectActiveSession();

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const handleSwitchRole = async (targetRole: 'admin' | 'student') => {
    setLoading(true);
    try {
      const res = await api.switchRole(targetRole);
      if (res.success && res.user) {
        setCurrentUser(res.user);
        if (targetRole === 'admin') {
          setCurrentView('manage-archive');
        } else {
          setCurrentView('home');
        }
        setNotification(`Perspective switched to ${targetRole === 'admin' ? 'Administrator' : 'Student Mercer'}.`);
        setTimeout(() => setNotification(''), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Submit Mistaking log to backend indices
  const handleCommitTriggeredMistake = async () => {
    if (!selectedPaperId) return;
    try {
      const res = await api.addMistake({
        paperId: selectedPaperId,
        questionId: triggerMistakeModal.questionId,
        questionText: triggerMistakeModal.questionText,
        notes: triggerMistakeModal.notes || 'Revisit formulas step layout.',
        weakTopic: triggerMistakeModal.weakTopic || 'General syllabus core principles'
      });

      if (res.success) {
        setTriggerMistakeModal({
          active: false,
          questionId: '',
          questionText: '',
          notes: '',
          weakTopic: ''
        });
        setNotification('Mistake reference logged and saved to review registry!');
        setTimeout(() => setNotification(''), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-[#050505] flex flex-col items-center justify-center z-50 select-none">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-baseline justify-center text-on-primary font-display-lg text-[28px] font-bold shadow-[0_0_25px_rgba(111,225,255,0.15)] animate-bounce">
            P
          </div>
          <p className="font-label-sm text-xs text-on-surface-variant uppercase tracking-widest mt-4">Synchronizing academic clusters...</p>
        </div>
      </div>
    );
  }

  // Hide general app wrap when analyzing document inside Cinematic fullscreen Arena
  const inWorkspaceSession = !!selectedPaperId;

  return (
    <div id="papergrid-workspace-arena" className="min-h-screen bg-[#050505] text-[#F5F1EA] flex relative">
      
      {/* Dynamic unified system actions notification */}
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-24 left-1/2 transform -translate-x-1/2 bg-surface text-[#bcc9cd] border border-white/5 py-3 px-6 rounded-lg text-xs font-semibold z-[60] flex items-center gap-3 shadow-2xl bg-[#141927]"
          >
            <Sparkles className="w-4 h-4 text-primary animate-spin" style={{ animationDuration: '3s' }} />
            <span>{notification}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DETAILED ADD MISTAKE FLOATING FORM MODAL */}
      <AnimatePresence>
        {triggerMistakeModal.active && (
          <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center p-6 z-[60] select-none">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#0D1018] border border-white/5 rounded-2xl max-w-lg w-full p-6 space-y-6 shadow-2xl relative text-left"
            >
              <div className="flex gap-2 items-center text-error border-b border-white/5 pb-3">
                <AlertCircle className="w-5 h-5 text-error shrink-0" />
                <h3 className="font-headline-lg-mobile text-sm font-semibold uppercase tracking-wider text-on-surface">Log Exam Error Coordinates</h3>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="font-label-sm text-[8px] text-on-surface-variant uppercase tracking-wider block font-bold select-none">Failing Question Node</label>
                  <p className="p-3 bg-black/40 border border-white/5 text-on-surface text-xs rounded-lg mt-1 font-mono italic">
                    "{triggerMistakeModal.questionText}"
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="font-label-sm text-[8px] text-on-surface-variant uppercase tracking-wider block font-bold">Weak Subject Area / Chapter</label>
                  <input 
                    type="text"
                    value={triggerMistakeModal.weakTopic}
                    onChange={(e) => setTriggerMistakeModal({ ...triggerMistakeModal, weakTopic: e.target.value })}
                    placeholder="e.g. Ray Optics, Calculus Minima, Alternating currents"
                    className="w-full bg-[#1c1b1b] border border-white/5 rounded p-2 text-xs text-on-surface focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-label-sm text-[8px] text-on-surface-variant uppercase tracking-wider block font-bold">Notes Attachment</label>
                  <textarea 
                    value={triggerMistakeModal.notes}
                    onChange={(e) => setTriggerMistakeModal({ ...triggerMistakeModal, notes: e.target.value })}
                    placeholder="Explain what exactly went wrong, mathematical mistakes, or solutions constraints to remember..."
                    className="w-full bg-[#1c1b1b] border border-white/5 rounded p-3 text-xs text-on-surface h-24 focus:outline-none resize-none placeholder:text-on-surface-variant/40"
                  />
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-white/5">
                <button 
                  onClick={() => setTriggerMistakeModal({ ...triggerMistakeModal, active: false })}
                  className="px-4 py-2 border border-white/5 text-on-surface-variant rounded-lg text-[10px] font-label-sm font-semibold uppercase cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleCommitTriggeredMistake}
                  className="px-5 py-2 bg-error text-white rounded-lg text-[10px] font-label-sm font-bold uppercase tracking-wider cursor-pointer"
                >
                  Save mistake entry
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CORE FRAME LAYOUT */}
      {!currentUser ? (
        /* IMMERSIVE PAPERGRID CINEMATIC AUTH FORM GATE */
        <div className="w-full min-h-screen bg-[#050505] flex items-center justify-center p-4 selection:bg-cyan-500/30">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.06),transparent_65%)] pointer-events-none" />
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-[460px] bg-[#0B0B0F] border border-white/5 rounded-3xl p-8 space-y-8 shadow-[0_20px_50px_rgba(0,0,0,0.8)] relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-60" />

            {/* BRANDING HEADER */}
            <div className="text-center space-y-3">
              <div className="mx-auto w-12 h-12 rounded-2xl bg-gradient-to-br from-[#22D3EE] via-[#22D3EE] to-[#8B5CF6] flex items-baseline justify-center text-black font-display text-[26px] font-extrabold shadow-[0_0_20px_rgba(34,211,238,0.25)]">
                P
              </div>
              <div className="space-y-1">
                <h2 className="text-2xl font-bold text-[#F5F7FA] tracking-tight">PaperGrid</h2>
                <p className="text-xs text-[#9CA3AF] max-w-[320px] mx-auto">
                  Log in to access original CBSE boards with solutions, bookmarks, and active mistakes tracker.
                </p>
              </div>
            </div>

            {/* STATUS FEEDBACK LOGS */}
            {authError && (
              <div className="p-3 bg-red-950/40 border border-red-900/40 text-red-400 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{authError}</span>
              </div>
            )}
            {authSuccess && (
              <div className="p-3 bg-[#101014] border border-cyan-500/20 text-[#22D3EE] text-xs rounded-xl flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>{authSuccess}</span>
              </div>
            )}

            {/* CORE AUTH FORM LAYOUT */}
            <div className="space-y-5">
              {isSignUp && (
                <div className="space-y-1.5 text-left">
                  <label className="text-[10px] text-[#9CA3AF] uppercase tracking-wider font-semibold">Display Name</label>
                  <div className="relative">
                    <UserCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]/60" />
                    <input 
                      type="text"
                      className="w-full bg-[#101014] border border-white/5 rounded-xl py-3 pl-11 pr-4 text-sm text-[#F5F7FA] focus:outline-none focus:border-[#22D3EE]/50 transition-colors"
                      placeholder="e.g. Alex Mercer"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5 text-left">
                <label className="text-[10px] text-[#9CA3AF] uppercase tracking-wider font-semibold">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]/60" />
                  <input 
                    type="email"
                    className="w-full bg-[#101014] border border-white/5 rounded-xl py-3 pl-11 pr-4 text-sm text-[#F5F7FA] focus:outline-none focus:border-[#22D3EE]/50 transition-colors"
                    placeholder="student@papergrid.edu"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                  />
                </div>
              </div>

              {isSignUp && (
                <div className="space-y-1.5 text-left">
                  <label className="text-[10px] text-[#9CA3AF] uppercase tracking-wider font-semibold">Assigned System Role</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button 
                      type="button"
                      onClick={() => setAuthRole('student')}
                      className={`py-2.5 rounded-xl text-xs uppercase tracking-wider font-bold transition-all border ${authRole === 'student' ? 'bg-[#22D3EE]/10 border-[#22D3EE] text-[#22D3EE]' : 'bg-[#101014] border-white/5 text-[#9CA3AF] hover:text-[#F5F7FA]'}`}
                    >
                      Student
                    </button>
                    <button 
                      type="button"
                      onClick={() => setAuthRole('admin')}
                      className={`py-2.5 rounded-xl text-xs uppercase tracking-wider font-bold transition-all border ${authRole === 'admin' ? 'bg-[#8B5CF6]/10 border-[#8B5CF6] text-[#8B5CF6]' : 'bg-[#101014] border-white/5 text-[#9CA3AF] hover:text-[#F5F7FA]'}`}
                    >
                      Admin (12k)
                    </button>
                  </div>
                </div>
              )}

              <button
                onClick={async () => {
                  setAuthError('');
                  setAuthSuccess('');
                  if (!authEmail) {
                    setAuthError('Please state email address container to verify credentials.');
                    return;
                  }
                  setLoading(true);
                  try {
                    if (isSignUp) {
                      const res = await api.register(authName || 'Academic Enquirer', authEmail, authRole);
                      if (res.success) {
                        setAuthSuccess('Registration successful! Launching PaperGrid clusters...');
                        const profile = await api.getCurrentUser();
                        if (profile.success && profile.user) {
                          setCurrentUser(profile.user);
                          if (profile.user.role === 'admin') {
                            setCurrentView('manage-archive');
                          } else {
                            setCurrentView('home');
                          }
                        }
                      }
                    } else {
                      const res = await api.login(authEmail);
                      if (res.success) {
                        setAuthSuccess('Credentials matching! Loading workspace...');
                        const profile = await api.getCurrentUser();
                        if (profile.success && profile.user) {
                          setCurrentUser(profile.user);
                          if (profile.user.role === 'admin') {
                            setCurrentView('manage-archive');
                          } else {
                            setCurrentView('home');
                          }
                        }
                      }
                    }
                  } catch (e: any) {
                    setAuthError(e.message || 'Firebase Auth processing exception. Check logs.');
                  } finally {
                    setLoading(false);
                  }
                }}
                className="w-full py-3.5 bg-gradient-to-r from-[#22D3EE] to-[#8B5CF6] text-black font-extrabold text-sm uppercase tracking-widest rounded-xl hover:opacity-90 active:scale-[0.99] transition-all shadow-[0_4px_20px_rgba(34,211,238,0.2)] cursor-pointer mt-2"
              >
                {isSignUp ? 'Construct digital account' : 'Verify credentials'}
              </button>
            </div>

            {/* TOGGLE FORM SIGNUP vs LOGIN */}
            <div className="pt-4 border-t border-white/5 text-center">
              <button 
                onClick={() => {
                  setAuthError('');
                  setIsSignUp(!isSignUp);
                }}
                className="text-xs text-[#22D3EE] hover:underline hover:text-cyan-400 font-medium cursor-pointer"
              >
                {isSignUp ? 'Already registered? Log in here' : 'New to PaperGrid? Sign up for a free portal'}
              </button>
            </div>

            {/* PRE-BUILT EVALUATION PRESETS CARDS */}
            <div className="bg-[#101014] border border-white/5 rounded-2xl p-4 text-left space-y-3 select-none">
              <div className="flex items-center gap-1.5 text-[#22D3EE] text-[9px] font-bold uppercase tracking-widest">
                <Key className="w-3.5 h-3.5" />
                Sandbox Test Presets (Instant verification)
              </div>
              <p className="text-[10px] text-[#9CA3AF]">
                Select any test profile below to instantly connect. Perfect for testing role permissions:
              </p>
              
              <div className="grid grid-cols-2 gap-2 mt-2">
                <button
                  onClick={() => {
                    setAuthEmail('student@papergrid.edu');
                    setIsSignUp(false);
                  }}
                  className="p-2.5 bg-[#0B0B0F] border border-white/5 hover:border-[#22D3EE]/30 rounded-xl text-left hover:bg-white/[0.02]"
                >
                  <div className="text-[10px] font-bold text-[#F5F7FA] truncate">Grade 12 Student</div>
                  <div className="text-[9px] text-[#9CA3AF] truncate mt-0.5">student@papergrid.edu</div>
                </button>
                
                <button
                  onClick={() => {
                    setAuthEmail('admin@papergrid.edu');
                    setIsSignUp(false);
                  }}
                  className="p-2.5 bg-[#0B0B0F] border border-white/5 hover:border-[#8B5CF6]/30 rounded-xl text-left hover:bg-white/[0.02]"
                >
                  <div className="text-[10px] font-bold text-[#F5F7FA] truncate">System Admin</div>
                  <div className="text-[9px] text-[#9CA3AF] truncate mt-0.5">admin@papergrid.edu</div>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      ) : !inWorkspaceSession ? (
        /* STANDARD WORKSPACE BOARD (WITH SIDEBAR & HEADER NAVIGATION) */
        <React.Fragment>
          <SideBar 
            currentUser={currentUser}
            activeView={currentView}
            onViewChange={(view) => setCurrentView(view)}
            onSwitchRole={handleSwitchRole}
            onLogout={async () => {
              setLoading(true);
              try {
                await api.logout();
                setCurrentUser(null);
                setNotification("Successfully signed out of session.");
                setTimeout(() => setNotification(''), 3000);
              } catch (e) {
                console.error(e);
              } finally {
                setLoading(false);
              }
            }}
          />

          <div className="flex-1 flex flex-col min-w-0 pl-0 md:pl-[280px]">
            <Header currentUser={currentUser} />

            <main id="primary-view-panel" className="flex-1 p-6 md:p-10 overflow-y-auto w-full max-w-7xl mx-auto space-y-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentView}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                >
                  {currentView === 'home' && (
                    <Dashboard 
                      currentUser={currentUser} 
                      onOpenPaper={(id) => setSelectedPaperId(id)}
                      onNavigateView={(view) => setCurrentView(view)}
                    />
                  )}

                  {currentView === 'past-papers' && (
                    <PastPapers onOpenPaper={(id) => setSelectedPaperId(id)} />
                  )}

                  {currentView === 'saved-papers' && (
                    <PastPapers onOpenPaper={(id) => setSelectedPaperId(id)} savedOnly={true} />
                  )}

                  {currentView === 'subjects' && (
                    <Subjects onOpenPaper={(id) => setSelectedPaperId(id)} />
                  )}

                  {currentView === 'mistakes' && (
                    <Mistakes />
                  )}

                  {currentView === 'revision-activity' && (
                    <RevisionActivityComponent />
                  )}

                  {currentView === 'manage-archive' && (
                    <AdminCenter />
                  )}

                  {currentView === 'admin-analytics' && (
                    <AdminCenter />
                  )}
                </motion.div>
              </AnimatePresence>
            </main>
          </div>
        </React.Fragment>
      ) : (
        /* IMMERSIVE STREAMWORK FULLSCREEN (NO DECORATIVE SIDEBAR) */
        <PDFWorkspace 
          paperId={selectedPaperId}
          onBack={async () => {
            setSelectedPaperId(null);
            // Silent refresh of progress metrics details without showing full screen blocking screens
            try {
              const res = await api.getCurrentUser();
              if (res.success && res.user) {
                setCurrentUser(res.user);
              }
            } catch (e) {
              console.warn("Silent statistics sync failed on exit workspace.");
            }
          }}
          onAddMistakeTrigger={(questionId, questionText) => {
            setTriggerMistakeModal({
              active: true,
              questionId,
              questionText,
              notes: '',
              weakTopic: ''
            });
          }}
        />
      )}

    </div>
  );
}
