/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, ZoomIn, ZoomOut, Bookmark, Download, Maximize2, 
  BookOpen, ChevronLeft, ChevronRight, HelpCircle, Save, Plus, 
  Sparkles, Check, AlertCircle, FileText, SplitSquareVertical, FileSearch
} from 'lucide-react';
import { Paper } from '../types';
import { api } from '../utils/api';
import { motion, AnimatePresence } from 'motion/react';

// ========================================================
// LAZY RENDERING CORE CANVAS PAGE COMPONENT
// ========================================================
interface PDFPageCanvasProps {
  pdfDoc: any;
  pageNumber: number;
  zoom: number;
  onVisible: (pageNo: number) => void;
  onAddMistakeTrigger?: () => void;
  type: 'question' | 'solutions';
}

const PDFPageCanvas: React.FC<PDFPageCanvasProps> = ({
  pdfDoc,
  pageNumber,
  zoom,
  onVisible,
  onAddMistakeTrigger,
  type
}) => {
  const [isIntersecting, setIsIntersecting] = useState(false);
  const [isRendering, setIsRendering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderTaskRef = useRef<any>(null);

  // Intersection Observer for strict visible-only pre-rendering
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsIntersecting(true);
            onVisible(pageNumber);
          } else {
            setIsIntersecting(false);
          }
        });
      },
      {
        root: null, // observation matches the viewport
        rootMargin: '200px 0px 200px 0px', // slightly wider margin to cache page right before scroll
        threshold: 0.1,
      }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [pageNumber, onVisible]);

  // Clean Task and render loop with high dpr/retina sharpness support
  useEffect(() => {
    let active = true;

    const drawPage = async () => {
      if (!isIntersecting || !pdfDoc || !canvasRef.current) {
        console.log(`Page ${pageNumber} rendering deferred. isIntersecting: ${isIntersecting}, hasPdfDoc: ${!!pdfDoc}, hasCanvas: ${!!canvasRef.current}`);
        return;
      }

      setIsRendering(true);
      setError(null);
      console.log(`Page ${pageNumber} starting canvas drawing...`);
      
      // Stop ongoing tasks first to prevent layout flickers
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
          console.log(`Cancelled previous render task for page ${pageNumber}`);
        } catch (_) {}
      }

      try {
        const page = await pdfDoc.getPage(pageNumber);
        if (!active) return;

        const context = canvasRef.current.getContext('2d');
        if (context) {
          const scale = (zoom / 100) * 1.5; // Premium scaling factor
          const viewport = page.getViewport({ scale });
          const dpr = window.devicePixelRatio || 1;

          canvasRef.current.width = viewport.width * dpr;
          canvasRef.current.height = viewport.height * dpr;
          canvasRef.current.style.width = '100%';
          canvasRef.current.style.maxWidth = `${viewport.width}px`;
          canvasRef.current.style.height = 'auto';

          context.scale(dpr, dpr);

          const renderContext = {
            canvasContext: context,
            viewport: viewport
          };

          const renderTask = page.render(renderContext);
          renderTaskRef.current = renderTask;
          await renderTask.promise;
          console.log(`Page ${pageNumber} drawn successfully to canvas.`);
        } else {
          throw new Error("Failed to capture valid 2d canvas drawing context.");
        }
      } catch (err: any) {
        if (err.name !== 'RenderingCancelledException') {
          console.error(`Error rendering page ${pageNumber}:`, err);
          setError(err.message || String(err));
        }
      } finally {
        if (active) {
          setIsRendering(false);
        }
      }
    };

    drawPage();

    return () => {
      active = false;
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch (_) {}
      }
    };
  }, [isIntersecting, pdfDoc, pageNumber, zoom]);

  return (
    <div 
      ref={containerRef}
      className={`w-full bg-[#0B0B0F] border rounded-xl overflow-hidden relative transition-all duration-300 ${
        type === 'question' ? 'border-white/5 shadow-lg' : 'border-violet-500/10 shadow-lg'
      }`}
      style={{ minHeight: '380px' }}
    >
      {/* Page Label Ribbons */}
      <div className="p-3 border-b border-white/5 flex items-center justify-between bg-black/40 select-none">
        <span className="font-label-sm text-[10px] text-[#9CA3AF] uppercase tracking-widest font-bold flex items-center gap-1.5">
          <FileText className={`w-3.5 h-3.5 ${type === 'question' ? 'text-[#22D3EE]' : 'text-[#8B5CF6]'}`} />
          {type === 'question' ? 'Question Booklet' : 'Marking Scheme'} - Page {pageNumber}
        </span>
        
        {type === 'question' && onAddMistakeTrigger && (
          <button
            onClick={onAddMistakeTrigger}
            className="px-3 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded font-label-sm text-[9px] uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer font-bold"
            title="Log revision issue or error"
          >
            <Plus className="w-3 h-3" />
            Log Mistake
          </button>
        )}
      </div>

      {/* Inner drawing space */}
      <div className="p-4 bg-[#050508] flex items-center justify-center min-h-[340px]">
        {!isIntersecting ? (
          <div className="flex flex-col items-center justify-center gap-2 text-gray-500 py-20">
            <span className="text-[10px] font-mono tracking-widest animate-pulse uppercase">Scroll to Render Page {pageNumber}...</span>
          </div>
        ) : (
          <div className="relative border border-white/5 shadow-2xl bg-white rounded overflow-hidden max-w-full">
            {error ? (
              <div className="absolute inset-0 bg-red-950/40 backdrop-blur-[1px] flex flex-col items-center justify-center p-6 text-center z-10 transition-all">
                <AlertCircle className="w-8 h-8 text-red-400 mb-2 animate-bounce" />
                <span className="text-[9px] text-red-400 font-mono tracking-widest uppercase font-bold">Canvas Draw Blocked</span>
                <p className="text-[10px] text-gray-300 mt-1.5 font-mono leading-relaxed bg-black/60 p-2.5 rounded border border-red-500/10 max-w-xs">{error}</p>
              </div>
            ) : isRendering && (
              <div className="absolute inset-0 bg-black/45 backdrop-blur-[1px] flex items-center justify-center z-10 transition-all">
                <span className="text-[10px] text-[#22D3EE] font-mono tracking-widest animate-pulse">CREATING VECTOR PLANES...</span>
              </div>
            )}
            <canvas ref={canvasRef} className="mx-auto block" />
          </div>
        )}
      </div>
    </div>
  );
};

// ========================================================
// RESTRUCTURED MATURE PDF WORKSPACE SYSTEM
// ========================================================
interface PDFWorkspaceProps {
  paperId: string;
  onBack: () => void;
  onAddMistakeTrigger: (questionId: string, questionText: string) => void;
}

export const PDFWorkspace: React.FC<PDFWorkspaceProps> = ({ paperId, onBack, onAddMistakeTrigger }) => {
  const [paper, setPaper] = useState<Paper | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalSolutionsPages, setTotalSolutionsPages] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [splitMode, setSplitMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [questionError, setQuestionError] = useState<string | null>(null);
  const [solutionsError, setSolutionsError] = useState<string | null>(null);
  
  const [userNotes, setUserNotes] = useState<string>('');
  const [bookmarks, setBookmarks] = useState<number[]>([]);
  const [savedSuccessMsg, setSavedSuccessMsg] = useState('');
  const [showProgressToast, setShowProgressToast] = useState(false);

  // References
  const pageRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});
  const workspaceRef = useRef<HTMLDivElement>(null);

  // pdf.js document instances
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [solutionsDoc, setSolutionsDoc] = useState<any>(null);

  // CORS bypass relative proxy generator
  const getProxiedUrl = (originalUrl: string) => {
    if (!originalUrl) return '';
    if (originalUrl.startsWith('/api') || originalUrl.startsWith('data:')) return originalUrl;
    return `/api/pdf-proxy?url=${encodeURIComponent(originalUrl)}`;
  };

  // Load Past Paper metadata
  useEffect(() => {
    let active = true;
    async function initWorkspace() {
      setIsLoading(true);
      setQuestionError(null);
      setSolutionsError(null);
      try {
        const res = await api.getPaperById(paperId);
        if (!active) return;

        if (res.success) {
          setPaper(res.paper);
          setIsSaved(res.isSaved);
          
          // Restore student custom local notes
          const storedNotes = localStorage.getItem(`notes_${paperId}`);
          if (storedNotes) setUserNotes(storedNotes);

          // Restore student bookmarks
          const storedBookmarks = localStorage.getItem(`bookmarks_${paperId}`);
          if (storedBookmarks) {
            try { setBookmarks(JSON.parse(storedBookmarks)); } catch(e){}
          }
          
          let initialPage = 1;
          if (res.activity) {
            initialPage = Math.max(1, Math.min(10, Math.round((res.activity.progress / 100) * 10)));
          }
          setCurrentPage(initialPage);

          // Render via Canvas using CDN pdf.js
          const pdfjsLib = (window as any).pdfjsLib || (window as any)['pdfjs-dist/build/pdf'];
          if (pdfjsLib) {
            // Guarantee pdfjsLib worker configuration explicitly via same-origin Blob proxy
            try {
              const blobCode = 'importScripts("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js");';
              const blob = new Blob([blobCode], { type: 'application/javascript' });
              pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(blob);
            } catch (err) {
              console.warn("Worker options configuration deferred:", err);
            }
            await Promise.all([
              loadPdfLibDocument(res.paper.fileUrl, 'question'),
              res.paper.markingSchemeUrl ? loadPdfLibDocument(res.paper.markingSchemeUrl, 'solutions') : Promise.resolve()
            ]);
          } else {
            console.error("pdf.js lib missing from window context!");
            setQuestionError("PDF parsing engine failed to initialize due to missing native libraries.");
          }
        }
      } catch (err: any) {
        console.error("Failed to initialize cinematic PDF workspace:", err);
        setQuestionError(`Failed to fetch exam paper meta indexing information: ${err.message || err}`);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    initWorkspace();
    return () => {
      active = false;
    };
  }, [paperId]);

  // Pre-load Document objects using core pdf.js canvas API
  const loadPdfLibDocument = async (url: string, type: 'question' | 'solutions') => {
    try {
      if (type === 'question') setQuestionError(null);
      else setSolutionsError(null);

      const pdfjsLib = (window as any).pdfjsLib || (window as any)['pdfjs-dist/build/pdf'];
      if (!pdfjsLib) {
        throw new Error("pdfjsLib is not loaded in window context");
      }
      const proxiedUrl = getProxiedUrl(url);

      // Stream PDF as stable ArrayBuffer to bypass browser transport controls and range request errors
      const response = await fetch(proxiedUrl);
      if (!response.ok) {
        throw new Error(`Failed to load binary PDF segment: status code ${response.status}`);
      }
      const dataBuffer = await response.arrayBuffer();

      if (dataBuffer.byteLength === 0) {
        throw new Error(`Empty file stream encountered (0 bytes binary length)`);
      }

      const loadingTask = pdfjsLib.getDocument({
        data: new Uint8Array(dataBuffer),
        useWorkerFetch: false,
        isEvalSupported: false
      });
      const pdf = await loadingTask.promise;
      
      if (type === 'question') {
        setPdfDoc(pdf);
        setTotalPages(pdf.numPages);
      } else {
        setSolutionsDoc(pdf);
        setTotalSolutionsPages(pdf.numPages);
      }
    } catch (err: any) {
      console.warn(`Local Canvas engine error preloading PDF (${type}):`, err);
      const errMsg = err.message || String(err);
      if (type === 'question') {
        setQuestionError(errMsg);
      } else {
        setSolutionsError(errMsg);
      }
    }
  };

  const scrollToPage = (pNum: number) => {
    if (pNum < 1 || pNum > totalPages) return;
    setCurrentPage(pNum);
    const element = pageRefs.current[pNum];
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Handle Sheet page scrolling & locking updates
  const handlePageChange = async (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return;
    scrollToPage(newPage);
    
    try {
      const completionPercentage = Math.round((newPage / totalPages) * 100);
      await api.saveActivityProgress({
        paperId,
        progress: completionPercentage,
        completed: newPage === totalPages,
        timeSpent: 2
      });
      setShowProgressToast(true);
      setTimeout(() => setShowProgressToast(false), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleZoomIn = () => setZoom(z => Math.min(180, z + 10));
  const handleZoomOut = () => setZoom(z => Math.max(60, z - 10));

  // Toggle saving to user saved bookmarks registry
  const handleToggleSave = async () => {
    try {
      const res = await api.toggleSavePaper(paperId);
      if (res.success) {
        setIsSaved(res.saved);
        setSavedSuccessMsg(res.saved ? 'Exam paper bookmarked into your Saved list.' : 'Removed from Saved library.');
        setTimeout(() => setSavedSuccessMsg(''), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Local Page bookmarks
  const handleLocalBookmarkToggle = () => {
    let updated;
    if (bookmarks.includes(currentPage)) {
      updated = bookmarks.filter(b => b !== currentPage);
    } else {
      updated = [...bookmarks, currentPage].sort();
    }
    setBookmarks(updated);
    localStorage.setItem(`bookmarks_${paperId}`, JSON.stringify(updated));
    setSavedSuccessMsg(bookmarks.includes(currentPage) ? 'Page bookmark deleted.' : 'Page bookmarked successfully.');
    setTimeout(() => setSavedSuccessMsg(''), 2000);
  };

  // Preserve custom note jotter
  const handlePreserveNote = () => {
    localStorage.setItem(`notes_${paperId}`, userNotes);
    setSavedSuccessMsg('Note snapshot locked to profile memory.');
    setTimeout(() => setSavedSuccessMsg(''), 2500);
  };

  // Listen to standard keyboard bindings for seamless document browsing
  useEffect(() => {
    const handleKeys = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) return;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        handlePageChange(currentPage + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        handlePageChange(currentPage - 1);
      }
    };
    window.addEventListener('keydown', handleKeys);
    return () => window.removeEventListener('keydown', handleKeys);
  }, [currentPage, totalPages]);

  const handleDownloadPaper = () => {
    if (paper?.fileUrl) {
      window.open(paper.fileUrl, '_blank');
      setSavedSuccessMsg('Opening full high-definition PDF file in a new tab...');
      setTimeout(() => setSavedSuccessMsg(''), 3000);
    }
  };

  return (
    <div 
      id="pdf-workspace-container" 
      className={`fixed inset-0 bg-[#050505] text-[#F5F7FA] flex flex-col z-50 ${isFullscreen ? 'p-0' : 'p-0 md:pl-[280px]'}`}
      ref={workspaceRef}
    >
      {/* Toast Notifications */}
      <AnimatePresence>
        {savedSuccessMsg && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            className="absolute top-20 left-1/2 transform -translate-x-1/2 bg-[#0E0E14] border border-white/10 px-6 py-3 rounded-lg flex items-center gap-3 shadow-2xl z-50"
          >
            <Sparkles className="w-4 h-4 text-[#22D3EE]" />
            <span className="font-label-sm text-[11px] font-semibold text-white">{savedSuccessMsg}</span>
          </motion.div>
        )}
        {showProgressToast && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 0.9, scale: 1 }}
            exit={{ opacity: 0 }}
            className="absolute bottom-6 right-6 bg-[#0E0E12] text-white border border-white/5 py-1.5 px-3 rounded-full flex items-center gap-2 font-label-sm text-[10px] uppercase tracking-widest z-50 shadow-xl"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#22D3EE] animate-pulse"></span>
            Locked Page {currentPage} ({Math.round((currentPage / totalPages) * 100)}%)
          </motion.div>
        )}
      </AnimatePresence>

      {/* TOP DECK CONTROLLER */}
      <header className="h-16 bg-[#0B0B0F] border-b border-white/5 px-6 flex items-center justify-between shadow-lg relative z-40 select-none">
        <div className="flex items-center gap-4">
          <button 
            id="pdf-workspace-back-btn"
            onClick={onBack} 
            className="w-10 h-10 rounded-lg hover:bg-white/5 flex items-center justify-center text-[#9CA3AF] hover:text-[#22D3EE] transition-all cursor-pointer"
            title="Exit Workspace"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-label-sm text-[9px] text-[#22D3EE] uppercase bg-[#22D3EE]/10 px-2 py-0.5 rounded font-semibold">
                Class {paper?.class || '12'} CBSE
              </span>
              <span className="font-label-sm text-[9px] text-[#9CA3AF] uppercase bg-white/5 px-1.5 py-0.5 rounded font-mono">
                {paper?.set || 'Set 1'}
              </span>
              <span className="font-label-sm text-[9px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded font-mono">
                {paper?.year || '2025'}
              </span>
            </div>
            <h1 className="font-headline-lg-mobile text-xs font-semibold truncate max-w-sm mt-0.5 text-[#F5F7FA]">
              {paper?.title || 'Loading Board Examination Paper...'}
            </h1>
          </div>
        </div>

        {/* MIDDLE BAR DECK - ZOOM & NAVIGATION CONTROLS */}
        <div className="hidden lg:flex items-center gap-4 bg-[#101014] border border-white/5 shadow-inner px-4 py-1.5 rounded-lg">
          <button 
            id="pdf-prev-page" 
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            className="text-[#9CA3AF] hover:text-[#22D3EE] disabled:opacity-30 p-1 cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <div className="font-label-sm text-xs select-none flex items-center gap-1.5 text-[#F5F7FA]">
            Page 
            <input 
              type="text" 
              value={currentPage}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                if (!isNaN(val)) handlePageChange(val);
              }}
              className="bg-black/40 border border-white/10 rounded w-8 text-center py-0.5 font-bold focus:border-[#22D3EE] focus:outline-none text-[#22D3EE]"
            />
            of <span className="font-bold text-[#22D3EE]">{totalPages}</span>
          </div>

          <button 
            id="pdf-next-page" 
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className="text-[#9CA3AF] hover:text-[#22D3EE] disabled:opacity-30 p-1 cursor-pointer transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div className="w-px h-4 bg-white/10" />

          <button 
            id="pdf-zoom-out" 
            onClick={handleZoomOut}
            className="text-[#9CA3AF] hover:text-[#22D3EE] p-1 cursor-pointer transition-colors"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="font-label-sm text-[10px] w-12 text-center text-[#9CA3AF] select-none font-mono">
            {zoom}%
          </span>
          <button 
            id="pdf-zoom-in" 
            onClick={handleZoomIn}
            className="text-[#9CA3AF] hover:text-[#22D3EE] p-1 cursor-pointer transition-colors"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>

        {/* RIGHT BAR WORKSPACE UTIL FLAGS */}
        <div className="flex items-center gap-2">
          <button 
            id="pdf-toggle-split-view"
            onClick={() => setSplitMode(!splitMode)}
            className={`px-3 py-1.5 rounded-lg border flex items-center gap-2 font-label-sm text-[10px] uppercase tracking-wider transition-all cursor-pointer ${splitMode ? 'bg-[#8B5CF6]/15 text-[#8B5CF6] border-[#8B5CF6]/30 hover:bg-[#8B5CF6]/25 shadow-[0_0_12px_rgba(139,92,246,0.2)]' : 'border-white/5 hover:border-white/10 hover:bg-white/5 text-[#9CA3AF]'}`}
            title="Open marking answer scheme side-by-side"
          >
            <SplitSquareVertical className="w-4 h-4" />
            <span className="hidden sm:inline">Split Solutions</span>
          </button>

          <button 
            id="pdf-toggle-bookmark"
            onClick={handleLocalBookmarkToggle}
            className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-all cursor-pointer ${bookmarks.includes(currentPage) ? 'bg-[#22D3EE]/20 text-[#22D3EE] border-[#22D3EE]/40 animate-pulse' : 'border-white/5 hover:bg-white/5 text-[#9CA3AF]'}`}
            title="Bookmark Current Page"
          >
            <Bookmark className="w-4 h-4" />
          </button>

          <button 
            id="pdf-save-database"
            onClick={handleToggleSave}
            className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-all cursor-pointer ${isSaved ? 'bg-[#8B5CF6]/20 text-[#8B5CF6] border-[#8B5CF6]/40' : 'border-white/5 hover:bg-white/5 text-[#9CA3AF]'}`}
            title="Save exam document into Saved folder"
          >
            <Save className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>

          <button 
            id="pdf-download-file"
            onClick={handleDownloadPaper}
            className="w-9 h-9 rounded-lg border border-white/5 hover:bg-white/5 text-[#9CA3AF] flex items-center justify-center transition-all cursor-pointer"
            title="Open original PDF in new window"
          >
            <Download className="w-4 h-4" />
          </button>

          <button 
            id="pdf-fullscreen"
            onClick={() => {
              setIsFullscreen(!isFullscreen);
              if (!isFullscreen) {
                workspaceRef.current?.requestFullscreen?.().catch(() => {});
              } else {
                document.exitFullscreen?.().catch(() => {});
              }
            }}
            className="w-9 h-9 rounded-lg border border-white/5 hover:bg-white/5 text-[#9CA3AF] flex items-center justify-center transition-all cursor-pointer"
            title="Toggle Fullscreen"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* CORE WORKSPACE ARENA */}
      <div className="flex-1 flex overflow-hidden relative" style={{ background: '#050505' }}>
        
        {/* LEFT PANEL DECK - PAGE THUMBNAILS NAVIGATION */}
        <aside className="w-48 bg-[#0B0B0F] border-r border-white/5 hidden md:flex flex-col z-20 select-none">
          <div className="p-4 border-b border-white/5">
            <h3 className="font-label-sm text-[10px] text-[#9CA3AF] uppercase tracking-widest flex items-center gap-1.5 font-bold">
              <FileSearch className="w-3.5 h-3.5 text-[#22D3EE]" />
              Paper Pages
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-3 scrollbar-hide">
            {Array.from({ length: totalPages }).map((_, i) => {
              const pNum = i + 1;
              const hasBookmark = bookmarks.includes(pNum);
              return (
                <div 
                  key={pNum}
                  onClick={() => handlePageChange(pNum)}
                  className={`relative cursor-pointer rounded-lg border group overflow-hidden transition-all duration-300 ${currentPage === pNum ? 'border-[#22D3EE] bg-[#22D3EE]/5 shadow-[0_0_15px_rgba(34,211,238,0.1)]' : 'border-white/5 hover:border-white/10 hover:bg-white/[0.02]'}`}
                >
                  <div className="h-20 bg-[#101014] flex flex-col justify-between p-2.5 relative">
                    <div className="flex justify-between items-center w-full">
                      <span className="font-label-sm text-[7px] opacity-35 text-[#9CA3AF]">CBSE BOARD</span>
                      {hasBookmark && <Bookmark className="w-2.5 h-2.5 text-[#22D3EE] fill-current" />}
                    </div>
                    
                    <div className="space-y-1 mt-1">
                      <div className="h-1 bg-white/10 rounded w-3/4 group-hover:bg-white/20 transition-all"></div>
                      <div className="h-1 bg-white/10 rounded w-1/2 group-hover:bg-white/20 transition-all"></div>
                    </div>

                    <div className="flex justify-between items-center text-[9px] text-[#9CA3AF] pt-1">
                      <span className="font-mono text-[8px] opacity-50">Pg {pNum}</span>
                      {currentPage === pNum && <span className="text-[7px] text-[#22D3EE] font-bold uppercase">VIEW</span>}
                    </div>
                    
                    {currentPage === pNum && (
                      <div className="absolute inset-y-0 bottom-0 h-[3px] bg-[#22D3EE]" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* CORE SCROLL ARENA FOR RETINA CANVASES */}
        <div className="flex-1 flex overflow-hidden relative">
          {/* Skeletonloader cover when preloading full pdf data stream from database */}
          <AnimatePresence>
            {isLoading && (
              <motion.div 
                initial={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 bg-[#050505] flex flex-col items-center justify-center z-30"
              >
                <div className="w-full max-w-xl px-6 space-y-4">
                  <div className="h-10 bg-[#101014] rounded-md animate-pulse w-2/3" />
                  <div className="h-4 bg-[#101014] rounded animate-pulse w-full mt-2" />
                  <div className="h-4 bg-[#101014] rounded animate-pulse w-5/6" />
                  
                  <div className="h-[450px] bg-[#101014]/60 rounded-xl border border-white/5 animate-pulse mt-8 flex flex-col items-center justify-center gap-4 shadow-2xl">
                    <Sparkles className="w-10 h-10 text-[#22D3EE] opacity-25 animate-spin" style={{ animationDuration: '4s' }} />
                    <span className="font-label-sm text-[11px] text-gray-400 font-semibold tracking-wider uppercase">Constructing Sharp Rendering Plane...</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <main className="flex-1 flex flex-col lg:flex-row items-stretch justify-center relative min-w-0 bg-[#050510]/20 overflow-hidden">
            <div className="w-full h-full flex flex-col xl:flex-row gap-6 items-stretch justify-center overflow-hidden">
              
              {/* QUESTIONS SCROLL COLUMN */}
              <div 
                className={`flex-1 overflow-y-auto px-4 md:px-8 py-6 space-y-8 flex flex-col items-center scrollbar-hide scroll-smooth ${
                  splitMode ? 'w-full xl:w-1/2' : 'w-full max-w-4xl mx-auto'
                }`}
                id="questions-scroll-col"
              >
                {questionError ? (
                  <div className="w-full max-w-lg bg-red-950/20 border border-red-500/20 rounded-xl p-8 text-center space-y-4 my-12 shadow-2xl">
                    <AlertCircle className="w-12 h-12 text-red-400 mx-auto animate-pulse" />
                    <h3 className="text-sm font-semibold text-red-300">Question Booklet Loading Blocked</h3>
                    <p className="text-xs text-gray-400 font-mono leading-relaxed bg-black/40 p-3 rounded border border-white/5">{questionError}</p>
                    <p className="text-[11px] text-gray-500 leading-relaxed">This usually occurs when Firebase Storage responds with an untrusted certificate or if sandbox cross-origin parameters block content streams.</p>
                    <div className="pt-3 flex justify-center gap-3">
                      <button 
                        onClick={() => {
                          if (paper) loadPdfLibDocument(paper.fileUrl, 'question');
                        }}
                        className="px-4 py-2 bg-[#22D3EE]/10 hover:bg-[#22D3EE]/25 border border-[#22D3EE]/30 text-[#22D3EE] rounded-lg text-xs font-semibold cursor-pointer transition-all"
                      >
                        Retry Loading
                      </button>
                      {paper?.fileUrl && (
                        <a 
                          href={paper.fileUrl} 
                          target="_blank" 
                          rel="noreferrer"
                          className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-lg text-xs font-semibold transition-all inline-flex items-center gap-1"
                        >
                          <Download className="w-3.5 h-3.5" />
                          View Original PDF
                        </a>
                      )}
                    </div>
                  </div>
                ) : (
                  Array.from({ length: totalPages }).map((_, i) => {
                    const pNum = i + 1;
                    return (
                      <div 
                        key={`q-col-page-${pNum}`} 
                        ref={(el) => { pageRefs.current[pNum] = el; }} 
                        className="w-full"
                      >
                        <PDFPageCanvas
                          pdfDoc={pdfDoc}
                          pageNumber={pNum}
                          zoom={zoom}
                          onVisible={(p) => setCurrentPage(p)}
                          onAddMistakeTrigger={() => 
                            onAddMistakeTrigger(
                              `Page ${pNum}`, 
                              `Exam past paper questionnaire, class ${paper?.class || '12'} ${paper?.set || 'Set 1'}.`
                            )
                          }
                          type="question"
                        />
                      </div>
                    );
                  })
                )}
              </div>

              {/* ANSWERS / SOLUTIONS SCROLL COLUMN (IF SPLITMODE IS TOGGLED) */}
              {splitMode && (
                <div 
                  className="flex-1 overflow-y-auto px-4 md:px-8 py-6 space-y-8 flex flex-col items-center border-l border-white/5 bg-[#07070a]/45 scrollbar-hide scroll-smooth w-full xl:w-1/2"
                  id="solutions-scroll-col"
                >
                  {solutionsError ? (
                    <div className="w-full max-w-lg bg-red-950/20 border border-red-500/20 rounded-xl p-8 text-center space-y-4 my-12 shadow-2xl">
                      <AlertCircle className="w-12 h-12 text-red-400 mx-auto animate-pulse" />
                      <h3 className="text-sm font-semibold text-red-300">Answer Scheme Loading Blocked</h3>
                      <p className="text-xs text-gray-400 font-mono leading-relaxed bg-black/40 p-3 rounded border border-white/5">{solutionsError}</p>
                      <div className="pt-3 flex justify-center gap-3">
                        <button 
                          onClick={() => {
                            if (paper && paper.markingSchemeUrl) loadPdfLibDocument(paper.markingSchemeUrl, 'solutions');
                          }}
                          className="px-4 py-2 bg-[#8B5CF6]/10 hover:bg-[#8B5CF6]/25 border border-[#8B5CF6]/30 text-[#8B5CF6] rounded-lg text-xs font-semibold cursor-pointer transition-all"
                        >
                          Retry Scheme
                        </button>
                        {paper?.markingSchemeUrl && (
                          <a 
                            href={paper.markingSchemeUrl} 
                            target="_blank" 
                            rel="noreferrer"
                            className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-lg text-xs font-semibold transition-all inline-flex items-center gap-1"
                          >
                            <Download className="w-3.5 h-3.5" />
                            View Marking Scheme
                          </a>
                        )}
                      </div>
                    </div>
                  ) : totalSolutionsPages > 0 ? (
                    Array.from({ length: totalSolutionsPages }).map((_, i) => {
                      const pNum = i + 1;
                      return (
                        <div 
                          key={`sol-col-page-${pNum}`} 
                          className="w-full"
                        >
                          <PDFPageCanvas
                            pdfDoc={solutionsDoc}
                            pageNumber={pNum}
                            zoom={zoom}
                            onVisible={() => {}} // does not override/scramble main page index tracker
                            type="solutions"
                          />
                        </div>
                      );
                    })
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-gray-500 space-y-3">
                      <AlertCircle className="w-8 h-8 text-violet-400 opacity-60" />
                      <p className="font-label-sm text-xs text-gray-400">Loading answer solutions scheme document...</p>
                    </div>
                  )}
                </div>
              )}

            </div>
          </main>
        </div>

        {/* RIGHT PANEL CONTROL DECK - Student Revision Notes & Scratch Jotter */}
        <aside className="w-72 bg-[#0B0B0F] border-l border-white/5 hidden xl:flex flex-col z-20">
          <div className="p-4 border-b border-white/5">
            <h3 className="font-label-sm text-[10px] text-[#9CA3AF] uppercase tracking-widest flex items-center gap-1.5 font-bold">
              <BookOpen className="w-3.5 h-3.5 text-[#8B5CF6]" />
              Revision Scribbler
            </h3>
          </div>
          
          <div className="flex-1 p-5 flex flex-col gap-5 overflow-y-auto">
            {/* Quick stats on page memory */}
            <div className="bg-[#101014] rounded-lg p-4 border border-white/5 space-y-3">
              <span className="font-label-sm text-[9px] uppercase tracking-widest text-[#9CA3AF] font-bold">Bookmarks memory slot</span>
              <div className="flex justify-between items-center bg-black/10 py-1 font-mono">
                <span className="text-[11px] text-[#9CA3AF]">Stored bookmark indices:</span>
                <span className="font-mono text-xs text-[#22D3EE] font-bold">{bookmarks.length || '0'}</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {bookmarks.map((b) => (
                  <span 
                    key={b} 
                    onClick={() => handlePageChange(b)}
                    className="cursor-pointer bg-[#22D3EE]/10 border border-[#22D3EE]/20 text-[#22D3EE] px-2 py-0.5 rounded font-mono text-[9px] hover:bg-[#22D3EE]/25 transition-colors font-bold"
                  >
                    Pg {b}
                  </span>
                ))}
                {bookmarks.length === 0 && (
                  <span className="text-[10px] opacity-40 italic text-gray-500">None set. Browse & click bookmark tool.</span>
                )}
              </div>
            </div>

            {/* Note text slot */}
            <div className="flex-1 flex flex-col gap-2">
              <label className="font-label-sm text-[9px] text-[#9CA3AF] uppercase tracking-wider block font-bold select-none">Private Student Jotter</label>
              <textarea
                value={userNotes}
                onChange={(e) => setUserNotes(e.target.value)}
                placeholder="Write specific formulas, constraints, exam tips, key pointers, or reminders for this question paper here..."
                className="flex-1 w-full bg-black/40 border border-white/10 rounded-lg p-3 text-xs text-[#F5F7FA] font-mono leading-relaxed focus:border-[#22D3EE] focus:outline-none placeholder:text-gray-600 resize-none"
              />
              <button 
                onClick={handlePreserveNote}
                className="w-full py-2 bg-gradient-to-r from-primary/10 to-secondary/10 hover:from-primary/20 hover:to-secondary/20 border border-white/5 text-white font-label-sm text-[9.5px] uppercase tracking-widest rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer font-bold"
              >
                <Check className="w-3.5 h-3.5 text-[#22D3EE]" />
                Preserve Note
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
