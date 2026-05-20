/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { db, getSupabase } from './server/db-store';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parsers
  app.use(express.json({ limit: '60mb' }));
  app.use(express.urlencoded({ extended: true, limit: '60mb' }));

  // Create public papers search directories and write miniature PDF assets if not present
  const papersDir = path.join(process.cwd(), 'public', 'papers');
  if (!fs.existsSync(papersDir)) {
    fs.mkdirSync(papersDir, { recursive: true });
  }

  // A tiny, valid PDF file containing a single page of text to test our PDF library
  const miniPdfBase64 = 
    'JVBERi0xLjQKMSAwIG9iajw8L1R5cGUvQ2F0YWxvZy9QYWdlcyAyIDAgUj4+ZW5kb2JqMiAwIG9iajw8L1R5cGUvUGFnZXMvS2lkc1szIDAgUl0vQ291bnQgMT4+ZW5kb2JqMyAwIG9iajw8L1R5cGUvUGFnZS9QYXJlbnQgMiAwIFIvTWVkaWFCb3hbMCAwIDU5NSA4NDJdL1Jlc291cmNlczw8L0ZvbnQ8PC9GMSA0IDAgUj4+Pj4vQ29udGVudHMgNSAwIFI+PmVuZG9iag00IDAgb2JqPDwvVHlwZS9Gb250L1N1YnR5cGUvVHlwZTEvQmFzZUZvbnQvSGVsdmV0aWNhPj5lbmRvYmo1IDAgb2JqPDwvTGVuZ3RoIDcwPj5zdHJlYW0NQlQNL0YxIDI0IFRmDTUwIDcwMCBUZDUNKEhlbGxvLCBQYXBlckdyaWQgQ0JTRSBXb3Jrc3BhY2UpIFRqDUNFVA0lZW5kc3RyZWFtDWVuZG9iag14cmVmDTAgNg0wMDAwMDAwMDAwIDY1NTM1IGYNCjAwMDAwMDAwMTcgMDAwMDAgbg0KMDAwMDAwMDA2NiAwMDAwMCBuDQowMDAwMDAwMTIwIDAwMDAwIG4NCjAwMDAwMDAyNDQgMDAwMDAgbg0KMDAwMDAwMDMwMyAwMDAwMCBuDXRyYWlsZXIDPDwvU2l6ZSA2L1Jvb3QgMSAwIFI+PUNzdGFydHhyZWYDNDI0DSUlRU9G';

  const samplePdfs = [
    'CBSE_Class12_Physics_2024_Set1.pdf',
    'CBSE_Class12_Physics_2024_MS.pdf',
    'CBSE_Class12_Maths_2024_Set1.pdf',
    'CBSE_Class12_Maths_2024_MS.pdf',
    'CBSE_Class12_Physics_2023_Compartment.pdf',
    'CBSE_Class12_Physics_2023_MS.pdf',
    'CBSE_Class12_Chemistry_2022_Term2.pdf',
    'CBSE_Class12_Chemistry_2022_MS.pdf',
    'Biology_Genetics_Mock_2024.pdf',
    'Biology_Genetics_Mock_2024_MS.pdf'
  ];

  const pdfBuffer = Buffer.from(miniPdfBase64, 'base64');
  samplePdfs.forEach(filename => {
    const fileLoc = path.join(papersDir, filename);
    if (!fs.existsSync(fileLoc)) {
      fs.writeFileSync(fileLoc, pdfBuffer);
      console.log(`Initialized sample past paper: ${filename}`);
    }
  });

  // API Middleware: Parse custom headers or session for mock user tracking
  app.use(async (req: Request, res: Response, next) => {
    try {
      const userIdHeader = req.headers['x-user-id'] || 'user-alex';
      const activeUserId = Array.isArray(userIdHeader) ? userIdHeader[0] : userIdHeader;
      const trackedUser = await db.getUserById(activeUserId);
      
      // Attach current user session object to application locals
      req.app.locals.currentUser = trackedUser || (await db.getUserById('user-alex'));
    } catch (e) {
      console.warn("Session retrieval failed. Serving standard guest Alex Mercer.");
    }
    next();
  });

  // ==========================================
  // AUTH API ENDPOINTS
  // ==========================================

  // Get current session student or admin user details
  app.get('/api/auth/me', (req: Request, res: Response) => {
    res.json({
      success: true,
      user: req.app.locals.currentUser
    });
  });

  // Switch perspective (toggle for sandbox testing convenience!)
  app.post('/api/auth/switch-role', async (req: Request, res: Response) => {
    const { role } = req.body;
    if (role === 'admin' || role === 'student') {
      const email = role === 'admin' ? 'admin@papergrid.com' : 'alex@papergrid.com';
      const user = await db.getUserByEmail(email);
      if (user) {
        req.app.locals.currentUser = user;
        res.json({ success: true, user });
        return;
      }
    }
    res.status(400).json({ success: false, message: 'Invalid role token switch request.' });
  });

  // Sign up credentials login
  app.post('/api/auth/register', async (req: Request, res: Response) => {
    const { name, email, role } = req.body;
    if (!name || !email) {
       res.status(400).json({ success: false, message: 'Missing name or email address field.' });
       return;
    }

    const existing = await db.getUserByEmail(email);
    if (existing) {
       req.app.locals.currentUser = existing;
       res.json({ success: true, user: existing });
       return;
    }

    const user = await db.createUser({
      name,
      email,
      role: role === 'admin' ? 'admin' : 'student',
      avatar: `https://images.unsplash.com/photo-${Math.floor(1500000000000 + Math.random() * 99999999)}?auto=format&fit=crop&w=120&h=120&q=80`,
    });

    req.app.locals.currentUser = user;
    res.json({ success: true, user });
  });

  app.post('/api/auth/login', async (req: Request, res: Response) => {
    const { email } = req.body;
    if (!email) {
       res.status(400).json({ success: false, message: 'Email address is required.' });
       return;
    }

    const user = await db.getUserByEmail(email);
    if (!user) {
       res.status(401).json({ success: false, message: 'Email address is not registered on PaperGrid.' });
       return;
    }

    req.app.locals.currentUser = user;
    res.json({ success: true, user });
  });

  // ==========================================
  // PAST PAPERS & SUBJECTS API
  // ==========================================

  // Get active CBSE subjects
  app.get('/api/subjects', async (req: Request, res: Response) => {
    const subjects = await db.getSubjects();
    res.json({
      success: true,
      subjects
    });
  });

  // Get papers with filtering options
  app.get('/api/papers', async (req: Request, res: Response) => {
    const { subjectId, year, difficulty, classVal, stream, search } = req.query;
    let list = await db.getPapers();

    if (subjectId) {
      list = list.filter(p => p.subjectId === subjectId);
    }
    if (year) {
      list = list.filter(p => p.year === parseInt(year as string, 10));
    }
    if (difficulty) {
      list = list.filter(p => p.difficulty.toLowerCase() === (difficulty as string).toLowerCase());
    }
    if (classVal) {
      list = list.filter(p => p.class === classVal);
    }
    if (stream) {
      list = list.filter(p => p.stream.toLowerCase() === (stream as string).toLowerCase());
    }
    if (search) {
      const q = (search as string).toLowerCase();
      list = list.filter(p => p.title.toLowerCase().includes(q) || p.set.toLowerCase().includes(q));
    }

    res.json({
      success: true,
      papers: list
    });
  });

  // Get singular paper info
  app.get('/api/papers/:id', async (req: Request, res: Response) => {
    const paper = await db.getPaperById(req.params.id);
    if (!paper) {
       res.status(404).json({ success: false, message: 'Paper not found.' });
       return;
    }

    const user = req.app.locals.currentUser;
    db.registerView(paper.id); // Add static views analytics count
    
    // Check if user has saved this paper
    const saves = await db.getSavedPapers(user.id);
    const isSaved = saves.some(s => s.paperId === paper.id);

    // Fetch related activities
    const activities = await db.getActivities(user.id);
    const activity = activities.find(a => a.paperId === paper.id);

    res.json({
      success: true,
      paper,
      isSaved,
      activity
    });
  });

  // Admin upload OR create past paper
  app.post('/api/admin/papers', async (req: Request, res: Response) => {
    const user = req.app.locals.currentUser;
    if (user.role !== 'admin') {
       res.status(403).json({ success: false, message: 'Access denied: Requires administrator privilege status.' });
       return;
    }

    const { title, subjectId, year, set, classVal, class: reqClass, stream, difficulty, marks, duration, fileUrl, markingSchemeUrl } = req.body;
    if (!title || !subjectId || !year || !set) {
       res.status(400).json({ success: false, message: 'Missing required metadata identifiers.' });
       return;
    }

    // Ensure the marking scheme file physically exists to prevent any white-screens in split view
    // If it points to an un-uploaded solution path, replicate the question booklet file
    if (fileUrl && fileUrl.startsWith('/papers/') && markingSchemeUrl && markingSchemeUrl.startsWith('/papers/')) {
      const qPath = path.join(process.cwd(), 'public', fileUrl);
      const mPath = path.join(process.cwd(), 'public', markingSchemeUrl);
      if (fs.existsSync(qPath) && !fs.existsSync(mPath)) {
        try {
          fs.copyFileSync(qPath, mPath);
          console.log(`Copied placeholder solutions document from ${qPath} to ${mPath}`);
        } catch (copyErr) {
          console.error("Failed to copy solutions scheme booklet file:", copyErr);
        }
      }
    }

    const newPaper = await db.createPaper({
      title,
      subjectId,
      year: parseInt(year, 10),
      set,
      class: (classVal || reqClass || '12') as '10' | '12',
      stream: (stream || 'Science') as any,
      difficulty: (difficulty || 'Medium') as any,
      marks: parseInt(marks || '70', 10),
      duration: parseInt(duration || '180', 10),
      fileUrl: fileUrl || '/papers/CBSE_Class12_Physics_2024_Set1.pdf',
      markingSchemeUrl: markingSchemeUrl || '/papers/CBSE_Class12_Physics_2024_MS.pdf',
      uploadedBy: user.id
    });

    res.json({
      success: true,
      message: 'Exam PDF paper successfully published to archive.',
      paper: newPaper
    });
  });

  // Admin edit past paper metadata
  app.put('/api/admin/papers/:id', async (req: Request, res: Response) => {
    const user = req.app.locals.currentUser;
    if (user.role !== 'admin') {
       res.status(403).json({ success: false, message: 'Admin role is mandatory.' });
       return;
    }

    const updated = await db.updatePaper(req.params.id, req.body);
    if (!updated) {
       res.status(404).json({ success: false, message: 'Exam paper match query failed.' });
       return;
    }

    res.json({
      success: true,
      message: 'Metadata indices successfully updated.',
      paper: updated
    });
  });

  // Admin remove/delete past paper
  app.delete('/api/admin/papers/:id', async (req: Request, res: Response) => {
    const user = req.app.locals.currentUser;
    if (user.role !== 'admin') {
       res.status(403).json({ success: false, message: 'Admin permission required.' });
       return;
    }

    const deleted = await db.deletePaper(req.params.id);
    if (!deleted) {
       res.status(404).json({ success: false, message: 'Target past paper indexing match empty.' });
       return;
    }

    res.json({
      success: true,
      message: 'Paper successfully deleted from central archive.',
      paper: deleted
    });
  });

  // ==========================================
  // SAVES API
  // ==========================================

  app.get('/api/saves', async (req: Request, res: Response) => {
    const user = req.app.locals.currentUser;
    const items = await db.getSavedPapers(user.id);
    const paperIds = items.map(s => s.paperId);
    const allPapers = await db.getPapers();
    const papers = allPapers.filter(p => paperIds.includes(p.id));

    res.json({
      success: true,
      saves: items,
      papers
    });
  });

  app.post('/api/saves/toggle', async (req: Request, res: Response) => {
    const user = req.app.locals.currentUser;
    const { paperId } = req.body;
    if (!paperId) {
       res.status(400).json({ success: false, message: 'Paper ID target missing.' });
       return;
    }

    const result = await db.toggleSavePaper(user.id, paperId);
    res.json({
      success: true,
      saved: result.saved
    });
  });

  // ==========================================
  // MISTAKES SYSTEM LOG ENDPOINTS
  // ==========================================

  app.get('/api/mistakes', async (req: Request, res: Response) => {
    const user = req.app.locals.currentUser;
    const mistakes = await db.getMistakes(user.id);
    res.json({
      success: true,
      mistakes
    });
  });

  app.post('/api/mistakes', async (req: Request, res: Response) => {
    const user = req.app.locals.currentUser;
    const { paperId, questionId, questionText, notes, weakTopic } = req.body;
    
    if (!paperId || !questionId || !questionText) {
       res.status(400).json({ success: false, message: 'Incomplete parameters supplied.' });
       return;
    }

    const added = await db.addMistake(user.id, {
      paperId,
      questionId,
      questionText,
      notes: notes || '',
      weakTopic: weakTopic || 'General Mechanics'
    });

    res.json({
      success: true,
      message: 'Mistake item successfully logged.',
      mistake: added
    });
  });

  app.put('/api/mistakes/:id/resolve', async (req: Request, res: Response) => {
    const user = req.app.locals.currentUser;
    const { resolved } = req.body;

    const modified = await db.resolveMistake(user.id, req.params.id, !!resolved);
    if (!modified) {
       res.status(404).json({ success: false, message: 'No registered mistakes list matched ID.' });
       return;
    }

    res.json({
      success: true,
      message: 'Mistake status updated.',
      mistake: modified
    });
  });

  app.delete('/api/mistakes/:id', async (req: Request, res: Response) => {
    const user = req.app.locals.currentUser;
    const deleted = await db.deleteMistake(user.id, req.params.id);
    if (!deleted) {
       res.status(404).json({ success: false, message: 'Target mistake was not found.' });
       return;
    }

    res.json({
      success: true,
      message: 'Mistake entry cleared.',
      mistake: deleted
    });
  });

  // ==========================================
  // REVISION ACTIVITIES & STATS ARCHIVE APIS
  // ==========================================

  app.get('/api/activities', async (req: Request, res: Response) => {
    const user = req.app.locals.currentUser;
    const activities = await db.getActivities(user.id);
    const allPapers = await db.getPapers();
    
    // Supplement activities with paper meta references
    const enriched = activities.map(act => {
      const paper = allPapers.find(p => p.id === act.paperId);
      return {
        ...act,
        paper: paper || null
      };
    });

    res.json({
      success: true,
      activities: enriched
    });
  });

  app.post('/api/activities/progress', async (req: Request, res: Response) => {
    const user = req.app.locals.currentUser;
    const { paperId, progress, completed, score, timeSpent } = req.body;

    if (!paperId) {
       res.status(400).json({ success: false, message: 'Paper matching criteria empty.' });
       return;
    }

    const updated = await db.saveActivityProgress(
      user.id,
      paperId,
      parseInt(progress || '0', 10),
      !!completed,
      { score: score !== undefined ? parseInt(score, 10) : undefined, timeSpent }
    );

    res.json({
      success: true,
      activity: updated
    });
  });

  // ==========================================
  // FILE UPLOAD AND PHYSICAL RECEPTIONS
  // ==========================================

  app.post('/api/admin/uploads', async (req: Request, res: Response) => {
    const user = req.app.locals.currentUser;
    if (user.role !== 'admin') {
       res.status(403).json({ success: false, message: 'Admin authority is required.' });
       return;
    }

    const { filename, fileBase64 } = req.body;
    if (!filename || !fileBase64) {
       res.status(400).json({ success: false, message: 'Missing raw document stream payloads.' });
       return;
    }

    try {
      const sanitizedName = filename.replace(/[^a-zA-Z0-9.\-_]/g, '_');
      const cleanBuffer = Buffer.from(fileBase64, 'base64');
      
      const supabase = getSupabase();
      if (supabase) {
        // Upload physical PDF document to real cloud bucketing bucket 'papers'
        const { data, error } = await supabase.storage.from('papers').upload(sanitizedName, cleanBuffer, {
          contentType: 'application/pdf',
          upsert: true
        });

        if (!error) {
          const { data: publicUrlData } = supabase.storage.from('papers').getPublicUrl(sanitizedName);
          console.log(`📡 File successfully written to Supabase Bucket: ${publicUrlData.publicUrl}`);
          res.json({
            success: true,
            fileUrl: publicUrlData.publicUrl,
            filename: sanitizedName,
            message: 'Binary past paper file written to Supabase Storage cloud bucket successfully.'
          });
          return;
        } else {
          console.error("Supabase storage bucket upload error. Falling back directly to local system...", error);
        }
      }

      // Local system storage fallback if Supabase Storage is not set up
      const folderName = path.join(process.cwd(), 'public', 'papers');
      if (!fs.existsSync(folderName)) {
        fs.mkdirSync(folderName, { recursive: true });
      }

      const targetFilePath = path.join(folderName, sanitizedName);
      fs.writeFileSync(targetFilePath, cleanBuffer);
      console.log(`Document saved locally to platform node storage: ${targetFilePath}`);

      const relativeUrl = `/papers/${sanitizedName}`;
      res.json({
        success: true,
        fileUrl: relativeUrl,
        filename: sanitizedName,
        message: 'Binary past paper file written to local platform node storage successfully.'
      });
    } catch (err: any) {
      console.error('File writing crashed:', err);
      res.status(500).json({ success: false, message: 'File IO server stream error.', error: err.message });
    }
  });

  // ==========================================
  // WORKSPACE ANALYTICS DATABOARD
  // ==========================================

  app.get('/api/admin/analytics', async (req: Request, res: Response) => {
    const user = req.app.locals.currentUser;
    if (user.role !== 'admin') {
       res.status(403).json({ success: false, message: 'Admin metrics permission required.' });
       return;
    }

    const analytics = await db.getAnalytics();
    res.json({
      success: true,
      analytics
    });
  });

  // ==========================================
  // PDF PROXY FOR BYPASSING CORS BLOCKS Entirely
  // ==========================================
  app.get('/pdf.worker.min.js', async (req: Request, res: Response) => {
    try {
      const response = await fetch('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js');
      if (!response.ok) {
        throw new Error(`CDN worker fetch returned status ${response.status}`);
      }
      res.setHeader('Content-Type', 'application/javascript');
      res.setHeader('Access-Control-Allow-Origin', '*');
      const body = await response.text();
      res.send(body);
    } catch (err: any) {
      console.error('Failed to proxy worker file:', err);
      res.status(500).send(`Failed to fetch worker: ${err.message}`);
    }
  });

  app.get('/api/pdf-proxy', async (req: Request, res: Response) => {
    try {
      const url = req.query.url as string;
      if (!url) {
        res.status(400).send('Missing url search parameter');
        return;
      }
      
      // Handle local folder pathing
      if (url.startsWith('/papers/') || url.startsWith('papers/')) {
        const localPath = path.join(process.cwd(), 'public', url.startsWith('/') ? url.substring(1) : url);
        if (fs.existsSync(localPath)) {
          res.setHeader('Content-Type', 'application/pdf');
          res.setHeader('Access-Control-Allow-Origin', '*');
          fs.createReadStream(localPath).pipe(res);
          return;
        }
      }

      // Handle remote HTTP/HTTPS endpoints
      if (url.startsWith('http://') || url.startsWith('https://')) {
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`Failed to fetch file via proxy with code: ${response.status}`);
        }
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Access-Control-Allow-Origin', '*');
        const buffer = await response.arrayBuffer();
        res.send(Buffer.from(buffer));
        return;
      }

      res.status(400).send('Unsupported or invalid URL format');
    } catch (err: any) {
      console.error('PDF proxy fetch error:', err);
      res.status(500).send(`Failed to proxy PDF: ${err.message}`);
    }
  });

  // Enable dynamic development asset server or production build delivery
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // Serve static files inside public folders explicitly
    app.use('/papers', express.static(path.join(process.cwd(), 'public', 'papers')));
    
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PaperGrid Server successfully running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
