/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Search, Bookmark, FileText, Download, Check, Sparkles, Filter, 
  HelpCircle, Clipboard, AlertCircle, PlayCircle, Eye
} from 'lucide-react';
import { api } from '../utils/api';
import { Paper, Subject } from '../types';

interface PastPapersProps {
  onOpenPaper: (id: string) => void;
  savedOnly?: boolean;
}

export const PastPapers: React.FC<PastPapersProps> = ({ onOpenPaper, savedOnly = false }) => {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter state
  const [subjectFilter, setSubjectFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [streamFilter, setStreamFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Notifications
  const [actionMsg, setActionMsg] = useState('');

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [subjRes, saveRes] = await Promise.all([
          api.getSubjects(),
          api.getSavedPapers()
        ]);
        
        if (subjRes.success) setSubjects(subjRes.subjects);
        if (saveRes.success) setSavedIds(saveRes.saves.map(s => s.paperId));

        // Fetch papers based on view filter
        const papersRes = await api.getPapers();
        if (papersRes.success) {
          setPapers(papersRes.papers);
        }
      } catch (err) {
        console.error('Failed to load past papers database:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleToggleSave = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid triggering full paper opens
    try {
      const res = await api.toggleSavePaper(id);
      if (res.success) {
        if (res.saved) {
          setSavedIds([...savedIds, id]);
          setActionMsg('Exam paper saved into bookmarked revision archive.');
        } else {
          setSavedIds(savedIds.filter(sid => sid !== id));
          setActionMsg('Removed paper bookmark registration.');
        }
        setTimeout(() => setActionMsg(''), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Compile active filters
  let filteredPapers = papers;

  if (savedOnly) {
    filteredPapers = filteredPapers.filter(p => savedIds.includes(p.id));
  }

  if (subjectFilter) {
    filteredPapers = filteredPapers.filter(p => p.subjectId === subjectFilter);
  }
  if (yearFilter) {
    filteredPapers = filteredPapers.filter(p => p.year === parseInt(yearFilter, 10));
  }
  if (difficultyFilter) {
    filteredPapers = filteredPapers.filter(p => p.difficulty.toLowerCase() === difficultyFilter.toLowerCase());
  }
  if (classFilter) {
    filteredPapers = filteredPapers.filter(p => p.class === classFilter);
  }
  if (streamFilter) {
    filteredPapers = filteredPapers.filter(p => p.stream === streamFilter);
  }
  if (searchTerm) {
    const q = searchTerm.toLowerCase();
    filteredPapers = filteredPapers.filter(p => 
      p.title.toLowerCase().includes(q) || 
      p.set.toLowerCase().includes(q) ||
      p.stream.toLowerCase().includes(q)
    );
  }

  return (
    <div className="space-y-8 select-none text-left">
      
      {/* Toast logs actions alert */}
      {actionMsg && (
        <div className="fixed top-24 left-1/2 transform -translate-x-1/2 bg-[#141927] border border-primary/20 text-primary py-2 px-6 rounded-lg font-label-sm text-xs shadow-xl z-50 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary animate-pulse" />
          <span>{actionMsg}</span>
        </div>
      )}

      {/* Hero Banner display section */}
      {!savedOnly && (
        <section className="relative w-full rounded-xl overflow-hidden min-h-[280px] flex items-center bg-gradient-to-br from-[#101014] to-[#141927]/40 border border-white/5 py-10 px-8 relative">
          <div className="absolute top-0 right-1/4 w-[250px] h-[250px] bg-[#7C83FF]/5 rounded-full blur-[80px] pointer-events-none" />
          <div className="relative z-10 w-full md:w-3/4">
            <span className="font-label-sm text-[8px] text-primary bg-primary/10 border border-primary/20 px-2.5 py-0.5 rounded uppercase tracking-widest mb-3 inline-block">Featured Collection</span>
            <h2 className="font-display-lg text-display-lg text-[#F5F1EA] mb-4 leading-tight">2024 Board Papers: Science Stream</h2>
            <div className="flex flex-wrap gap-6 mb-6 text-on-surface-variant font-label-sm text-[10px]">
              <div className="flex items-center gap-1.5"><Clipboard className="w-4 h-4 text-primary" /> Physics, Chem, Math, Bio</div>
              <div className="flex items-center gap-1.5"><FileText className="w-4 h-4 text-primary" /> 400+ Total Questions</div>
              <div className="flex items-center gap-1.5"><Sparkles className="w-4 h-4 text-primary" /> Official CBSE Marking Schemes</div>
            </div>
            
            {/* Quick jump physics paper button to demo */}
            <button 
              id="hero-open-featured-btn"
              onClick={() => {
                const physicsPaper = papers.find(p => p.subjectId === 'physics' && p.year === 2024);
                if (physicsPaper) onOpenPaper(physicsPaper.id);
              }}
              className="px-6 py-2.5 bg-primary text-black font-semibold font-label-sm text-[10px] uppercase tracking-wider rounded-lg hover:scale-95 transition-transform cursor-pointer"
            >
              Open Featured Bundle
            </button>
          </div>
        </section>
      )}

      {/* FILTER CONTROLLERS SECTION */}
      <section className="bg-[#101014] border border-white/5 rounded-xl p-6 space-y-4">
        
        <div className="flex items-center gap-2 font-label-sm text-[10px] text-on-surface-variant uppercase tracking-widest">
          <Filter className="w-4 h-4 text-primary" />
          <span>Refine Academic Vault Archives</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          
          {/* SEARCH FIELD */}
          <div className="col-span-1 lg:col-span-2 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant w-3.5 h-3.5" />
            <input 
              id="paper-list-search"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by keywords..."
              className="w-full bg-[#1c1b1b] border border-white/5 rounded-lg py-2 pl-9 pr-4 text-xs text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary h-10 transition-all placeholder:text-on-surface-variant/40"
            />
          </div>

          {/* SUBJECT DROPDOWN */}
          <select
            id="filter-subject"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="bg-[#1c1b1b] border border-white/5 rounded-lg text-xs p-2 text-on-surface focus:border-primary focus:outline-none h-10"
          >
            <option value="">All Subjects</option>
            {subjects.map(subj => (
              <option key={subj.id} value={subj.id}>{subj.name}</option>
            ))}
          </select>

          {/* YEAR DROPDOWN */}
          <select
            id="filter-year"
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="bg-[#1c1b1b] border border-white/5 rounded-lg text-xs p-2 text-on-surface focus:border-primary focus:outline-none h-10"
          >
            <option value="">All Years</option>
            <option value="2024">2024 Board Exams</option>
            <option value="2023">2023 Board Exams</option>
            <option value="2022">2022 Board Exams</option>
          </select>

          {/* DIFFICULTY DROPDOWN */}
          <select
            id="filter-difficulty"
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="bg-[#1c1b1b] border border-white/5 rounded-lg text-xs p-2 text-on-surface focus:border-primary focus:outline-none h-10"
          >
            <option value="">All Difficulties</option>
            <option value="easy">Easy (Pass focus)</option>
            <option value="medium">Medium (Target board)</option>
            <option value="hard">Hard (Rank booster)</option>
          </select>

          {/* STREAM DROPDOWN */}
          <select
            id="filter-stream"
            value={streamFilter}
            onChange={(e) => setStreamFilter(e.target.value)}
            className="bg-[#1c1b1b] border border-white/5 rounded-lg text-xs p-2 text-on-surface focus:border-primary focus:outline-none h-10"
          >
            <option value="">All Streams</option>
            <option value="Science">Science (Core)</option>
            <option value="Commerce">Commerce</option>
            <option value="General">General stream</option>
          </select>

        </div>
      </section>

      {/* CORE CARDS DIRECTORY LISTING */}
      <section className="space-y-4">
        <h3 className="font-headline-lg text-lg font-bold text-on-surface">
          {savedOnly ? 'Your Bookmarked Document list' : 'All Available Past Exams Archive'}
        </h3>

        {loading ? (
          <div className="h-44 flex items-center justify-center font-label-sm text-xs text-on-surface-variant uppercase tracking-widest animate-pulse">
            Syncing index databases...
          </div>
        ) : filteredPapers.length === 0 ? (
          <div className="bg-[#101014]/40 border border-dashed border-white/5 p-12 text-center rounded-xl font-label-sm text-xs text-on-surface-variant">
            No papers found matching your filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPapers.map((paper) => {
              const isSaved = savedIds.includes(paper.id);
              const subjectMeta = subjects.find(s => s.id === paper.subjectId);
              
              return (
                <div 
                  id={`paper-card-${paper.id}`}
                  key={paper.id}
                  onClick={() => onOpenPaper(paper.id)}
                  className="bg-[#101014] hover:bg-[#141927]/20 border border-white/5 hover:border-white/10 rounded-xl p-6 transition-all duration-300 flex flex-col justify-between min-h-[220px] cursor-pointer relative group card-component"
                >
                  {/* Subtle hover gradient tracker glow */}
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/0 to-primary/[0.02] opacity-0 group-hover:opacity-100 transition-opacity rounded-xl pointer-events-none" />

                  <div className="relative z-10">
                    <div className="flex justify-between items-start gap-4">
                      <span className="font-label-sm text-[8px] text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded uppercase tracking-wider block">
                        {subjectMeta?.name || 'Academic Core'}
                      </span>
                      <button
                        onClick={(e) => handleToggleSave(paper.id, e)}
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer bg-[#1c1b1b] border ${isSaved ? 'text-[#7C83FF] border-[#7C83FF]/35' : 'text-on-surface-variant border-white/5 hover:text-on-surface'}`}
                        title={isSaved ? 'Remove Bookmark' : 'Save paper'}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    <h4 className="font-headline-lg-mobile text-sm font-semibold truncate-2-lines text-on-surface mt-4 group-hover:text-primary transition-colors">
                      {paper.title}
                    </h4>
                    
                    <p className="font-label-sm text-[9px] text-[#bcc9cd]/80 font-mono mt-1 pr-4">
                      {paper.set} • CBSE Grade {paper.class} Exam • Marks: {paper.marks}
                    </p>
                  </div>

                  <div className="relative z-10 flex items-center justify-between border-t border-white/5 pt-4 mt-6">
                    <div className="flex items-center gap-2">
                      <Eye className="w-3.5 h-3.5 text-on-surface-variant/40" />
                      <span className="font-label-sm text-[8px] text-on-surface-variant uppercase tracking-wider font-mono">
                        {(paper.year * 7) % 243 + 120} Views
                      </span>
                    </div>

                    <span className="font-label-sm text-[9px] text-primary flex items-center gap-1 group-hover:underline">
                      Solve Workspace
                      <PlayCircle className="w-4 h-4 ml-0.5 mt-0.5 text-primary fill-none font-bold" />
                    </span>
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
