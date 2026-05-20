/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  BookOpen, ChevronRight, Clipboard, CheckCircle, FileText, 
  Award, PlayCircle, BarChart2, Star, Target, Check
} from 'lucide-react';
import { api } from '../utils/api';
import { Subject, Paper } from '../types';

interface SubjectsProps {
  onOpenPaper: (id: string) => void;
}

// Full chapters taxonomy mapping for CBSE Grade 12 sciences and mathematics
const CBSE_CHAPTERS_BY_SUBJECT: Record<string, string[]> = {
  physics: [
    'Unit I - Electrostatics (Electric Charges, Coulomb\'s Law)',
    'Unit II - Current Electricity (Ohm\'s Law, Kirchhoff\'s Laws)',
    'Unit III - Magnetic Effects of Current (Moving Charges, Biot-Savart)',
    'Unit IV - Electromagnetic Induction (Faraday\'s Law, Lenz\'s Law)',
    'Unit V - Alternating Currents (AC Circuits, Impedance plots)',
    'Unit VI - Electromagnetic Waves & Ray Optics (Prisms, Refraction index)',
    'Unit VII - Dual Nature of Matter (de Broglie Wavelength, Photocells)',
    'Unit VIII - Atoms & Nuclei (Rutherford, Bohr levels, Radioactive decay)',
    'Unit IX - Electronic Devices (Semiconductor Diodes, P-N Junction)'
  ],
  maths: [
    'Unit I - Relations and Functions (Equivalence, Inverse Trig)',
    'Unit II - Matrices and Determinants (Adjoints, Inverse matrices)',
    'Unit III - Calculus: Limits, Continuity and Differentiability',
    'Unit IV - Calculus: Applications of Derivatives (Minima & Maxima)',
    'Unit V - Calculus: Definite and Definite Integrals Calculus',
    'Unit VI - Calculus: Applications of Integrals (Area curves)',
    'Unit VII - Calculus: Homogeneous Differential Equations',
    'Unit VIII - Vectors & Three-Dimensional Geometry (Orthogonal projections)',
    'Unit IX - Linear Programming (Optimization, Feasible regions)'
  ],
  chemistry: [
    'Chapter 1 - Solid State and Solutions properties',
    'Chapter 2 - Electrochemistry (Nernst equation, Conductance)',
    'Chapter 3 - Chemical Kinetics (Rate laws, First-order half life)',
    'Chapter 4 - d-and f-Block Elements & Coordination chemistry',
    'Chapter 5 - Haloalkanes and Haloarenes reaction pathways',
    'Chapter 6 - Alcohols, Phenols and Ethers nucleophilic pathways',
    'Chapter 7 - Aldehydes, Ketones and Carboxylic Acids synthesis',
    'Chapter 8 - Organic Nitrogen containing compounds',
    'Chapter 9 - Biomolecules (Amino acids, Proteins, Glucose structure)'
  ],
  biology: [
    'Unit I - Sexual Reproduction in Flowering Plants & Mammals',
    'Unit II - Genetics and Evolution (Mendelian Inheritance, DNA strands)',
    'Unit III - Biology and Human Welfare (Pathogens, Antigens)',
    'Unit IV - Biotechnology: Principles, Processes and Applications',
    'Unit V - Ecology and Environment (Ecosystems, Biodiversity conservation)'
  ],
  cs: [
    'Topic 1 - Python programming revision (Dictionaries, List operations)',
    'Topic 2 - File Handling (Text files, Binary file serialization)',
    'Topic 3 - Data Structures (Stacks, Queues, LIFO models)',
    'Topic 4 - Computer Networks (Protocols, TCP/IP layouts, Topologies)',
    'Topic 5 - Database Query Language (SQL Syntax, Joins, Constraints)'
  ],
  english: [
    'Section A - Reading and Comprehension skills (Passage analysis)',
    'Section B - Creative Writing skills (Informal draft Notices, Letters)',
    'Section C - Literature Prose: Flamingo poetry logs',
    'Section D - Literature Prose: Vistas supplementary stories'
  ]
};

export const Subjects: React.FC<SubjectsProps> = ({ onOpenPaper }) => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [papers, setPapers] = useState<Paper[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Local storage completion list for our chapters
  const [completedChapters, setCompletedChapters] = useState<Record<string, boolean>>({});

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [subjRes, rentRes] = await Promise.all([
          api.getSubjects(),
          api.getPapers()
        ]);
        if (subjRes.success) setSubjects(subjRes.subjects);
        if (rentRes.success) setPapers(rentRes.papers);

        // Load local completion storage
        const savedMeta = localStorage.getItem('papergrid_completed_chapters');
        if (savedMeta) {
          setCompletedChapters(JSON.parse(savedMeta));
        }
      } catch (err) {
        console.error('Failed to load subjects catalogue:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleToggleChapter = (chapterKey: string) => {
    const updated = {
      ...completedChapters,
      [chapterKey]: !completedChapters[chapterKey]
    };
    setCompletedChapters(updated);
    localStorage.setItem('papergrid_completed_chapters', JSON.stringify(updated));
  };

  if (loading) {
    return (
      <div className="h-64 flex items-center justify-center font-label-sm text-xs text-on-surface-variant uppercase tracking-widest animate-pulse">
        Initializing Class Curriculum Index...
      </div>
    );
  }

  // Active Subject details rendering helper
  const activeSubject = subjects.find(s => s.id === selectedSubjectId);
  const activeChapters = selectedSubjectId ? (CBSE_CHAPTERS_BY_SUBJECT[selectedSubjectId] || []) : [];
  const relatedPapers = papers.filter(p => p.subjectId === selectedSubjectId);

  // Calculate subject completion rates
  const getSubjectCompletionCount = (id: string) => {
    const list = CBSE_CHAPTERS_BY_SUBJECT[id] || [];
    return list.filter(ch => completedChapters[`${id}_${ch}`]).length;
  };

  return (
    <div className="space-y-8 select-none text-left">
      
      {/* CASE 1: DISPLAY SUBJECT INDEX DIRECTORY OVERVIEW */}
      {!selectedSubjectId ? (
        <div className="space-y-6">
          <div className="flex flex-col gap-2">
            <h2 className="font-headline-lg text-lg font-bold text-on-surface">CBSE Premium Curriculum Subjects</h2>
            <p className="font-body-md text-xs text-on-surface-variant">
              Select any branch below to launch your dedicated revision workspace, track completed units, and review test histories.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {subjects.map((sub) => {
              const totalCh = CBSE_CHAPTERS_BY_SUBJECT[sub.id]?.length || 0;
              const completedCh = getSubjectCompletionCount(sub.id);
              const percentage = totalCh > 0 ? Math.round((completedCh / totalCh) * 100) : 0;

              return (
                <div 
                  id={`subject-card-${sub.id}`}
                  key={sub.id}
                  onClick={() => setSelectedSubjectId(sub.id)}
                  className="bg-[#101014] hover:bg-[#141927]/30 border border-white/5 hover:border-white/10 rounded-xl p-6 transition-all duration-300 cursor-pointer flex flex-col justify-between min-h-[200px] relative group"
                >
                  <div>
                    <span className="font-label-sm text-[8px] text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded uppercase tracking-wider block w-max">
                      CBSE Grade {sub.class} • {sub.stream}
                    </span>
                    <h3 className="font-headline-lg text-md font-semibold text-[#F5F1EA] mt-4 group-hover:text-primary transition-all">
                      {sub.name}
                    </h3>
                  </div>

                  <div className="mt-6 border-t border-white/5 pt-4 space-y-3">
                    <div className="flex justify-between items-center text-[10px] font-label-sm text-on-surface-variant">
                      <span>Completed units:</span>
                      <span className="font-bold text-[#F5F1EA]">{completedCh} / {totalCh}</span>
                    </div>

                    <div className="w-full h-1.5 bg-black/40 rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: `${percentage}%` }} />
                    </div>

                    <div className="flex items-center justify-between text-[9px] font-label-sm font-semibold text-primary pt-1 uppercase group-hover:translate-x-1.5 transition-transform duration-300">
                      <span>Launch workspace</span>
                      <ChevronRight className="w-4 h-4 text-primary" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* CASE 2: ACTIVE REVISION SUBJECT WORKSPACE DETAIL */
        <div className="space-y-8 animate-fade-in">
          
          {/* Workspace back control breadcrumbs */}
          <button 
            id="subject-workspace-back-btn"
            onClick={() => setSelectedSubjectId(null)}
            className="font-label-sm text-[10px] text-primary hover:text-white uppercase tracking-widest flex items-center gap-1.5 cursor-pointer bg-[#101014] border border-white/5 px-4 py-2 rounded-lg"
          >
            ← Back to curriculum roster
          </button>

          {/* Active Subject header block */}
          <section className="bg-gradient-to-br from-[#101014] to-[#141927]/60 border border-white/5 rounded-2xl p-8 relative">
            <div className="absolute top-0 right-1/4 w-44 h-44 bg-primary/5 rounded-full blur-[60px] pointer-events-none" />
            <span className="font-label-sm text-[8px] text-primary bg-primary/10 border border-primary/20 px-2.5 py-0.5 rounded uppercase font-semibold">Grade 12 Curriculum module</span>
            <h2 className="font-display-lg text-lg sm:text-[32px] font-bold text-[#F5F1EA] mt-3 leading-none uppercase">{activeSubject?.name} Workspace</h2>
            <p className="font-body-md text-xs text-on-surface-variant max-w-sm mt-1 leading-relaxed">
              Track chapter progressions, and instantly launch testing coordinates via past exam logs listed below.
            </p>
          </section>

          {/* SUBJECT CURRICULUM SPLIT LAYOUT */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Chapters tracker list columns (Span 2) */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="font-headline-lg text-sm font-bold text-on-surface uppercase tracking-wider flex items-center gap-1.5">
                <Target className="w-4 h-4 text-primary" />
                Syllabus Chapter Milestones
              </h3>

              <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
                {activeChapters.map((ch, i) => {
                  const chKey = `${selectedSubjectId}_${ch}`;
                  const isDone = !!completedChapters[chKey];

                  return (
                    <div 
                      key={i}
                      onClick={() => handleToggleChapter(chKey)}
                      className={`p-4 rounded-xl border flex items-center justify-between gap-4 transition-all cursor-pointer ${isDone ? 'bg-secondary/5 border-secondary/20 hover:bg-secondary/10' : 'bg-[#101014] border-white/5 hover:border-white/10 hover:bg-white/[0.01]'}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${isDone ? 'bg-secondary border-secondary text-black' : 'border-white/10 text-transparent'}`}>
                          <Check className="w-3.5 h-3.5 stroke-[4px]" />
                        </div>
                        <span className={`text-xs font-medium font-sans leading-relaxed ${isDone ? 'text-on-surface-variant line-through' : 'text-on-surface'}`}>
                          {ch}
                        </span>
                      </div>

                      <span className={`font-label-sm text-[8px] uppercase tracking-wider ${isDone ? 'text-secondary font-bold' : 'text-on-surface-variant/40'}`}>
                        {isDone ? 'Done' : 'Unvisited'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Side board stats and board documents coordinates */}
            <div className="flex flex-col gap-6">
              
              {/* Syllabus metrics indicator card */}
              <div className="bg-[#101014] border border-white/5 rounded-2xl p-6.5 select-none text-center">
                <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-4 text-primary">
                  <BarChart2 className="w-5 h-5" />
                </div>
                <h4 className="font-headline-lg text-[#F5F1EA] text-sm font-semibold">Active completion ratio</h4>
                
                <div className="text-[32px] font-bold text-primary mt-3">
                  {Math.round((getSubjectCompletionCount(selectedSubjectId || '') / activeChapters.length) * 100) || 0}%
                </div>
                
                <p className="font-label-sm text-[8px] text-on-surface-variant uppercase mt-1">
                  {getSubjectCompletionCount(selectedSubjectId || '')} of {activeChapters.length} active syllabus chapters audited done
                </p>
              </div>

              {/* Related Board papers block lists */}
              <div className="bg-[#101014] border border-white/5 rounded-2xl p-6 flex flex-col gap-4">
                <h4 className="font-headline-lg text-sm font-bold text-on-surface uppercase tracking-wider flex items-center gap-1.5 border-b border-white/5 pb-3">
                  <FileText className="w-4 h-4 text-primary" />
                  Related Past Exams
                </h4>

                <div className="space-y-3 overflow-y-auto max-h-[250px] pr-1">
                  {relatedPapers.length === 0 ? (
                    <p className="font-label-sm text-[9px] text-on-surface-variant uppercase leading-loose text-center py-4">No associated papers indexed yet.</p>
                  ) : (
                    relatedPapers.map(paper => (
                      <div 
                        key={paper.id}
                        onClick={() => onOpenPaper(paper.id)}
                        className="bg-black/30 hover:bg-[#141927]/30 border border-white/5 rounded-lg p-3 cursor-pointer group transition-all flex justify-between items-center"
                      >
                        <div className="min-w-0">
                          <h5 className="font-body-md text-xs font-semibold text-on-surface truncate group-hover:text-primary transition-colors">{paper.title}</h5>
                          <span className="font-label-sm text-[8px] text-on-surface-variant uppercase mt-0.5 tracking-wider block font-mono">Exam set {paper.year}</span>
                        </div>
                        <PlayCircle className="w-5 h-5 text-on-surface-variant group-hover:text-primary shrink-0 transition-all" />
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>

          </div>

        </div>
      )}

    </div>
  );
};
