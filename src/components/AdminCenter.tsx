/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  CloudUpload, FileText, Trash2, Edit2, Database, Users, TrendingUp, CheckCircle, 
  HelpCircle, Server, RefreshCw, Sparkles, AlertCircle
} from 'lucide-react';
import { api } from '../utils/api';
import { Paper, Subject, AnalyticsSummary } from '../types';

export const AdminCenter: React.FC = () => {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [analytics, setAnalytics] = useState<(AnalyticsSummary & { totalUsers: number; totalPapers: number; totalMistakes: number }) | null>(null);
  const [loading, setLoading] = useState(true);

  // Uploader Form States
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const [uploadStatusMsg, setUploadStatusMsg] = useState('');
  
  // New paper form meta
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [year, setYear] = useState('2025');
  const [set, setSet] = useState('Set 1');
  const [classVal, setClassVal] = useState('12');
  const [stream, setStream] = useState('Science');
  const [difficulty, setDifficulty] = useState('Medium');
  const [marks, setMarks] = useState('70');
  const [duration, setDuration] = useState('180');
  const [fileUrl, setFileUrl] = useState('');
  const [markingSchemeUrl, setMarkingSchemeUrl] = useState('');

  // Editing Modal States
  const [editingPaperId, setEditingPaperId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [papRes, subRes, analRes] = await Promise.all([
        api.getPapers(),
        api.getSubjects(),
        api.getAnalyticsSummary()
      ]);
      
      if (papRes.success) setPapers(papRes.papers);
      if (subRes.success) {
        setSubjects(subRes.subjects);
        if (subRes.subjects.length > 0) {
          setSubjectId(subRes.subjects[0].id);
        }
      }
      if (analRes.success) setAnalytics(analRes.analytics);
    } catch (err) {
      console.error('Failed to load administrator archive matrices:', err);
    } finally {
      setLoading(false);
    }
  };

  // Drag and drop events
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFileToUpload = async (file: File) => {
    if (!file) return;

    // Direct validation triggers
    if (file.size > 50 * 1024 * 1024) {
      setUploadStatusMsg('Validation Failed: Documents must not exceed the current 50MB file sizing cap.');
      return;
    }

    setUploadStatusMsg(`Scanning: Initializing binary buffers for ${file.name}...`);
    setUploadProgress(15);

    try {
      const reader = new FileReader();
      
      // Convert to base64 stream representation
      reader.onload = async (event) => {
        setUploadProgress(45);
        const result = event.target?.result as string;
        if (!result) return;
        
        const base64Index = result.indexOf('base64,') + 7;
        const rawBase64 = result.substring(base64Index);

        setUploadProgress(70);
        
        const activeSubj = subjects.find(s => s.id === subjectId);
        
        const response = await api.uploadFileBinary({
          filename: file.name,
          fileBase64: rawBase64,
          subjectName: activeSubj?.name || 'General_Syllabus',
          year,
          stream
        });

        if (response.success) {
          setUploadProgress(100);
          setFileUrl(response.fileUrl);
          // Set symmetric solutions key reference
          setMarkingSchemeUrl(response.fileUrl.replace('.pdf', '_MS.pdf'));
          setUploadStatusMsg(`Scanned: successfully written to platform block registry node.`);
          
          if (!title) {
            // Auto complete descriptive titles
            setTitle(`CBSE Class ${classVal} ${activeSubj?.name || 'Academic'} Main Paper ${year}`);
          }
        }
      };

      reader.readAsDataURL(file);
    } catch (err: any) {
      console.error(err);
      setUploadStatusMsg(`Error: File stream broken: ${err.message}`);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await processFileToUpload(e.dataTransfer.files[0]);
    }
  };

  const handleManualBrowse = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await processFileToUpload(e.target.files[0]);
    }
  };

  // Submit past paper indexing form
  const handleSubmitNewPaper = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !subjectId) {
      setUploadStatusMsg('Form Error: Verify that all required metadata fields are assigned.');
      return;
    }

    try {
      const res = await api.createPaper({
        title,
        subjectId,
        year: parseInt(year, 10),
        set,
        class: classVal as '10' | '12',
        stream: stream as any,
        difficulty: difficulty as any,
        marks: parseInt(marks, 10),
        duration: parseInt(duration, 10),
        fileUrl: fileUrl || '/papers/CBSE_Class12_Physics_2024_Set1.pdf',
        markingSchemeUrl: markingSchemeUrl || '/papers/CBSE_Class12_Physics_2024_MS.pdf'
      });

      if (res.success) {
        setUploadStatusMsg('Exam index successfully registered to CBSE library.');
        setUploadProgress(0);
        // Clean out form parameters
        setTitle('');
        setFileUrl('');
        setMarkingSchemeUrl('');
        loadAdminData(); // Refresh list indexes and stats charts
      }
    } catch (err: any) {
      setUploadStatusMsg(`Registry Error: ${err.message}`);
    }
  };

  const handleDeletePaper = async (id: string) => {
    if (!id) return;
    try {
      const res = await api.deletePaperFromArchive(id);
      if (res.success) {
        setPapers(papers.filter(p => p.id !== id));
        loadAdminData(); // Synchronize totals stats
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-10 select-none text-left">
      
      {/* Dynamic System Active Title area */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <div className="font-label-sm text-[9px] text-[#6fe1ff] mb-2 flex items-center gap-2 underline">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            VIRTUAL SYSTEM ACTIVE NODE PORT: 3000
          </div>
          <h2 className="font-headline-lg text-lg sm:text-[32px] font-bold text-on-surface">Archive Catalog Management</h2>
          <p className="font-body-md text-xs text-on-surface-variant max-w-xl mt-1 leading-relaxed">
            Index, audit, and modify registered mock assessment PDFs, marking keys references, and document metrics indexes across CBSE divisions.
          </p>
        </div>
        
        <button 
          onClick={loadAdminData}
          className="px-4 py-2 bg-black/40 hover:bg-[#101014] border border-white/5 rounded-lg flex items-center gap-2 font-label-sm text-[9px] uppercase tracking-wider text-on-surface hover:text-[#6fe1ff] transition-all cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Synchronize Nodes
        </button>
      </div>

      {/* DASHBOARD STATISTICS CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Total Indexed Documents */}
        <div className="bg-[#101014] border border-white/5 rounded-xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-1/4 w-[150px] h-[150px] bg-secondary/5 rounded-full blur-[40px] pointer-events-none" />
          <div className="relative z-10 flex flex-col justify-between h-full">
            <div className="flex justify-between items-start">
              <span className="font-label-sm text-[8px] text-on-surface-variant uppercase tracking-widest leading-none">Total Indexed sheets</span>
              <Database className="w-4 h-4 text-secondary" />
            </div>
            <div>
              <div id="stat-total-indexed" className="font-display-lg text-[32px] font-bold text-on-surface tracking-tight mt-4 select-text">
                {analytics?.totalPapersIndexed || 12450}
              </div>
              <div className="flex items-center gap-1.5 mt-2 font-label-sm text-[9px] text-primary">
                <TrendingUp className="w-4 h-4 text-primary" />
                <span>+34 index changes this calendar week</span>
              </div>
            </div>
          </div>
        </div>

        {/* Active Concurrent Users */}
        <div className="bg-[#101014] border border-white/5 rounded-xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-1/4 w-[150px] h-[150px] bg-primary/5 rounded-full blur-[40px] pointer-events-none" />
          <div className="relative z-10 flex flex-col justify-between h-full">
            <div className="flex justify-between items-start">
              <span className="font-label-sm text-[8px] text-on-surface-variant uppercase tracking-widest leading-none">Registered concurrent users</span>
              <Users className="w-4 h-4 text-primary" />
            </div>
            <div>
              <div id="stat-active-users" className="font-display-lg text-[32px] font-bold text-on-surface tracking-tight mt-4 select-text">
                {analytics?.activeUsersOnline || 892}
              </div>
              <div className="flex items-center gap-1.5 mt-2 font-label-sm text-[9px] text-on-surface-variant">
                <span>Total sandbox session profiles</span>
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              </div>
            </div>
          </div>
        </div>

        {/* Platform Node Specifications */}
        <div className="bg-[#101014] border border-white/5 rounded-xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-1/4 w-[150px] h-[150px] bg-[#7C83FF]/5 rounded-full blur-[40px] pointer-events-none" />
          <div className="relative z-10 flex flex-col justify-between h-full">
            <div className="flex justify-between items-start">
              <span className="font-label-sm text-[8px] text-on-surface-variant uppercase tracking-widest leading-none">Database cluster status</span>
              <Server className="w-4 h-4 text-[#7C83FF]" />
            </div>
            <div>
              <div id="stat-[#7C83FF]-papers" className="font-display-lg text-[32px] font-bold text-on-surface tracking-tight mt-4 select-text">
                {papers.length} Active Catalog
              </div>
              <div className="flex items-center gap-1.5 mt-2 font-label-sm text-[9px] text-[#bcc9cd]/80 font-mono">
                <span>Express local SQLite storage running.</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* BIG TWO-PANEL CORE SYSTEM VIEW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* DRAG AND DROP UPLINK CENTRE (Col 5) */}
        <div className="lg:col-span-5 bg-[#101014] border border-white/5 rounded-2xl p-6 flex flex-col justify-between min-h-[500px]">
          
          <div className="space-y-4">
            <h3 className="font-headline-lg text-sm font-bold text-[#F5F1EA] uppercase tracking-wider flex items-center gap-1.5">
              <CloudUpload className="w-4 h-4 text-primary" />
              Upload past paper binary
            </h3>

            {/* DRAGGABLE RECEPTOR CONTROL ZONE */}
            <div 
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all min-h-[220px] ${dragActive ? 'border-primary bg-primary/5' : 'border-white/10 hover:border-white/20 bg-black/20'}`}
            >
              <input 
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx"
                onChange={handleManualBrowse}
                className="hidden"
              />

              <div className="w-12 h-12 rounded-full bg-[#1c1b1b] border border-white/5 flex items-center justify-center mb-4 text-primary group-hover:scale-115 transition-transform duration-500 shadow-md">
                <CloudUpload className="w-6 h-6 text-primary" />
              </div>

              <h4 className="font-headline-lg-mobile text-xs font-semibold text-[#F5F1EA] mb-1.5">Drag & drop assessment documents</h4>
              <p className="font-body-md text-[10px] text-on-surface-variant max-w-[200px] leading-relaxed mb-4">
                Supported targets: PDF binaries under 50MB per sheet node.
              </p>

              <button 
                type="button"
                className="px-4 py-1.5 bg-primary text-black font-semibold font-label-sm text-[9px] uppercase tracking-widest rounded transition-all cursor-pointer shadow-md"
              >
                Browse directory
              </button>
            </div>

            {/* Action status message boards logs */}
            {uploadStatusMsg && (
              <div className="p-3 bg-black/40 border border-white/5 rounded text-[10px] font-mono leading-relaxed text-[#bcc9cd] whitespace-pre-wrap flex items-start gap-2">
                <AlertCircle className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                <span>{uploadStatusMsg}</span>
              </div>
            )}

            {/* Uplink Progress bar */}
            {uploadProgress > 0 && (
              <div className="space-y-1 select-none">
                <div className="flex justify-between items-center text-[8px] font-label-sm font-semibold uppercase tracking-widest text-[#bcc9cd]">
                  <span>Uploading stream buffers</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full h-1.5 bg-black/40 rounded-full overflow-hidden select-none">
                  <div className="h-full bg-primary" style={{ width: `${uploadProgress}%` }} />
                </div>
              </div>
            )}
          </div>

          {/* FORM COMPILER FOR CREATING INDIVIDUAL PAPERS DETAILS */}
          <form onSubmit={handleSubmitNewPaper} className="space-y-4 pt-6 border-t border-white/5 mt-6">
            
            <div className="space-y-1.5">
              <label className="font-label-sm text-[8px] text-[#bcc9cd] uppercase tracking-widest block font-bold">Metadata Assessment Title</label>
              <input 
                id="form-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. CBSE Class 12 Physics Main Paper 2025"
                required
                className="w-full bg-[#1c1b1b] border border-white/5 rounded p-2 text-xs text-on-surface focus:outline-none focus:border-primary"
              />
            </div>

            {/* Subject mapping dropdown selector form widgets */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="font-label-sm text-[8px] text-[#bcc9cd] uppercase tracking-widest block font-bold">Subject catalog</label>
                <select
                  id="form-subject"
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="w-full bg-[#1c1b1b] border border-white/5 rounded text-xs p-2 text-on-surface focus:border-primary focus:outline-none"
                >
                  {subjects.map(sub => (
                    <option key={sub.id} value={sub.id}>{sub.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="font-label-sm text-[8px] text-[#bcc9cd] uppercase tracking-widest block font-bold">Calendar Year</label>
                <input 
                  id="form-year"
                  type="text"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  placeholder="2025"
                  required
                  className="w-full bg-[#1c1b1b] border border-white/5 rounded p-2 text-xs text-on-surface focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="font-label-sm text-[8px] text-[#bcc9cd] uppercase tracking-widest block font-bold">Exam Set ID</label>
                <input 
                  id="form-set"
                  type="text"
                  value={set}
                  onChange={(e) => setSet(e.target.value)}
                  placeholder="Set 1"
                  className="w-full bg-[#1c1b1b] border border-white/5 rounded p-2 text-xs text-on-surface"
                />
              </div>
              <div className="space-y-1.5">
                <label className="font-label-sm text-[8px] text-[#bcc9cd] uppercase tracking-widest block font-bold">Class Grade</label>
                <select
                  id="form-class"
                  value={classVal}
                  onChange={(e) => setClassVal(e.target.value)}
                  className="w-full bg-[#1c1b1b] border border-white/5 rounded text-xs p-2 text-on-surface focus:outline-none"
                >
                  <option value="12">Class 12</option>
                  <option value="10">Class 10</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <label className="font-label-sm text-[7px] text-[#bcc9cd] uppercase tracking-wider block font-bold">Max Marks</label>
                <input 
                  id="form-marks"
                  type="text"
                  value={marks}
                  onChange={(e) => setMarks(e.target.value)}
                  className="w-full bg-[#1c1b1b] border border-white/5 rounded p-1 text-xs text-on-surface"
                />
              </div>
              <div className="space-y-1">
                <label className="font-label-sm text-[7px] text-[#bcc9cd] uppercase tracking-wider block font-bold">Duration (m)</label>
                <input 
                  id="form-duration"
                  type="text"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full bg-[#1c1b1b] border border-white/5 rounded p-1 text-xs text-on-surface"
                />
              </div>
              <div className="space-y-1">
                <label className="font-label-sm text-[7px] text-[#bcc9cd] uppercase tracking-wider block font-bold">Difficulty</label>
                <select 
                  id="form-difficulty"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full bg-[#1c1b1b] border border-white/5 rounded text-xs p-1 text-on-surface focus:outline-none"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>

            {/* Symmetrically structured physical files endpoints URLs values */}
            <div className="space-y-1 bg-black/20 p-3 rounded rounded-r-lg border border-white/5">
              <span className="font-label-sm text-[7px] text-primary uppercase font-mono tracking-widest block font-bold">Autogenerated storage routes:</span>
              <div className="text-[9px] font-mono select-all text-[#bcc9cd] mt-1 pr-6 leading-relaxed">
                QP: <span className="text-on-surface">{fileUrl || 'Preloading QP URL...'}</span>
              </div>
              <div className="text-[9px] font-mono select-all text-[#bcc9cd] pr-6 leading-relaxed">
                MS: <span className="text-on-surface">{markingSchemeUrl || 'Preloading MS URL...'}</span>
              </div>
            </div>

            {/* Core publisher commit button */}
            <button 
              id="form-submit-btn"
              type="submit"
              className="w-full py-2.5 bg-[#7C83FF] hover:bg-[#7178eb] text-black font-semibold font-label-sm text-[10px] uppercase tracking-wider rounded-lg transition-transform cursor-pointer shadow-[0_0_15px_rgba(124,131,255,0.2)]"
            >
              Publish CBSE Document to Active Nodes
            </button>

          </form>

        </div>

        {/* LIST MANAGEMENT TABLE BOARD (Col 7) */}
        <div className="lg:col-span-7 bg-[#101014] border border-white/5 rounded-2xl overflow-hidden flex flex-col">
          
          <div className="p-4 border-b border-white/5 bg-[#141927]/25 flex flex-wrap gap-4 justify-between items-center select-none">
            <h3 className="font-headline-lg-mobile text-sm font-semibold text-on-surface uppercase tracking-wider">Indexed Archives logs</h3>
            <span className="font-mono text-xs text-secondary bg-[#7C83FF]/15 border border-[#7C83FF]/30 px-2 py-0.5 rounded font-bold">
              {papers.length} Papers
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-black/35 border-b border-white/5 font-label-sm text-[9px] text-[#bcc9cd] uppercase tracking-widest select-none">
                  <th className="p-4">Document name</th>
                  <th className="p-4">Year</th>
                  <th className="p-4">Difficulty</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="text-xs divide-y divide-white/5 font-sans">
                {papers.map((p) => {
                  const subMeta = subjects.find(s => s.id === p.subjectId);
                  
                  return (
                    <tr key={p.id} className="hover:bg-white/[0.01]">
                      <td className="p-4 flex items-center gap-3">
                        <div className="w-7 h-7 bg-black/40 border border-white/10 flex items-center justify-center rounded text-error shrink-0">
                          <FileText className="w-4 h-4 text-error" />
                        </div>
                        <div className="truncate max-w-sm">
                          <div className="text-on-surface font-semibold truncate select-text">{p.title}</div>
                          <div className="font-label-sm text-[8px] text-on-surface-variant uppercase mt-0.5 tracking-wider select-none">
                            {subMeta?.name || 'CBSE'} • Set {p.set}
                          </div>
                        </div>
                      </td>

                      <td className="p-4 text-on-surface font-mono select-text font-bold">{p.year}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded font-mono text-[8px] uppercase tracking-wider font-bold ${p.difficulty === 'Hard' ? 'bg-error/10 text-error' : p.difficulty === 'Medium' ? 'bg-primary/10 text-primary' : 'bg-success/10 text-success'}`}>
                          {p.difficulty}
                        </span>
                      </td>

                      <td className="p-4 text-right">
                        <button
                          onClick={() => {
                            // Quick metadata fills for edit simulations
                            setTitle(p.title);
                            setSubjectId(p.subjectId);
                            setYear(String(p.year));
                            setSet(p.set);
                            setClassVal(p.class);
                            setMarks(String(p.marks));
                            setDuration(String(p.duration));
                            setFileUrl(p.fileUrl);
                            setMarkingSchemeUrl(p.markingSchemeUrl || '');
                            setUploadStatusMsg(`Scanned: details and storage routes loaded to form for adjustment.`);
                          }}
                          className="text-on-surface-variant hover:text-primary p-2 cursor-pointer inline-block"
                          title="Apply details to compiler forms"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        
                        <button
                          onClick={() => handleDeletePaper(p.id)}
                          className="text-on-surface-variant hover:text-error p-2 cursor-pointer inline-block ml-1"
                          title="Purge Paper catalog"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="p-4 border-t border-white/5 bg-black/15 flex items-center justify-between text-[10px] font-label-sm text-on-surface-variant select-none">
            <span>Showing {papers.length} of {analytics?.totalPapersIndexed || 12450} registered papers</span>
            <span className="font-mono text-[9px] uppercase">PaperGrid admin console v3.45</span>
          </div>

        </div>

      </div>

    </div>
  );
};
