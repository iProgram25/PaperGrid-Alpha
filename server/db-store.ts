/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import { User, Subject, Paper, SavedPaper, Mistake, RevisionActivity, AnalyticsSummary } from '../src/types';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

interface DatabaseSchema {
  users: User[];
  subjects: Subject[];
  papers: Paper[];
  saves: SavedPaper[];
  mistakes: Mistake[];
  activities: RevisionActivity[];
  analytics: AnalyticsSummary;
}

const DEFAULT_SUBJECTS: Subject[] = [
  { id: 'maths', name: 'Mathematics', stream: 'Science', class: '12', icon: 'calculate' },
  { id: 'physics', name: 'Physics', stream: 'Science', class: '12', icon: 'science' },
  { id: 'chemistry', name: 'Chemistry', stream: 'Science', class: '12', icon: 'biotech' },
  { id: 'biology', name: 'Biology', stream: 'Science', class: '12', icon: 'dna' },
  { id: 'cs', name: 'Computer Science', stream: 'Science', class: '12', icon: 'terminal' },
  { id: 'english', name: 'English Core', stream: 'General', class: '12', icon: 'menu_book' }
];

const DEFAULT_USERS: User[] = [
  {
    id: 'user-alex',
    name: 'Alex Mercer',
    email: 'alex@papergrid.com',
    role: 'student',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&h=120&q=80',
    createdAt: new Date().toISOString()
  },
  {
    id: 'user-admin',
    name: 'Armaan Basha (Admin)',
    email: 'admin@papergrid.com',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=120&h=120&q=80',
    createdAt: new Date().toISOString()
  }
];

const DEFAULT_PAPERS: Paper[] = [
  {
    id: 'paper-phys-2024',
    subjectId: 'physics',
    title: 'CBSE Class 12 Physics Main Paper 2024',
    year: 2024,
    set: 'Set 1',
    class: '12',
    stream: 'Science',
    difficulty: 'Medium',
    marks: 70,
    duration: 180,
    fileUrl: '/papers/CBSE_Class12_Physics_2024_Set1.pdf',
    markingSchemeUrl: '/papers/CBSE_Class12_Physics_2024_MS.pdf',
    uploadedBy: 'user-admin',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: 'paper-math-2024',
    subjectId: 'maths',
    title: 'CBSE Class 12 Mathematics Main Paper 2024',
    year: 2024,
    set: 'Set 1',
    class: '12',
    stream: 'Science',
    difficulty: 'Hard',
    marks: 80,
    duration: 180,
    fileUrl: '/papers/CBSE_Class12_Maths_2024_Set1.pdf',
    markingSchemeUrl: '/papers/CBSE_Class12_Maths_2024_MS.pdf',
    uploadedBy: 'user-admin',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString()
  },
  {
    id: 'paper-phys-2023',
    subjectId: 'physics',
    title: 'CBSE Class 12 Physics Compartment Paper 2023',
    year: 2023,
    set: 'Set 3 (Delhi Region)',
    class: '12',
    stream: 'Science',
    difficulty: 'Hard',
    marks: 70,
    duration: 180,
    fileUrl: '/papers/CBSE_Class12_Physics_2023_Compartment.pdf',
    markingSchemeUrl: '/papers/CBSE_Class12_Physics_2023_MS.pdf',
    uploadedBy: 'user-admin',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString()
  },
  {
    id: 'paper-chem-2022',
    subjectId: 'chemistry',
    title: 'CBSE Class 12 Chemistry Term 2 Paper 2022',
    year: 2022,
    set: 'All India',
    class: '12',
    stream: 'Science',
    difficulty: 'Medium',
    marks: 35,
    duration: 120,
    fileUrl: '/papers/CBSE_Class12_Chemistry_2022_Term2.pdf',
    markingSchemeUrl: '/papers/CBSE_Class12_Chemistry_2022_MS.pdf',
    uploadedBy: 'user-admin',
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString()
  },
  {
    id: 'paper-bio-mock-genetics',
    subjectId: 'biology',
    title: 'Biology - Chapterwise Mock: Genetics & Evolution',
    year: 2024,
    set: 'Custom Practice Set',
    class: '12',
    stream: 'Science',
    difficulty: 'Medium',
    marks: 50,
    duration: 90,
    fileUrl: '/papers/Biology_Genetics_Mock_2024.pdf',
    markingSchemeUrl: '/papers/Biology_Genetics_Mock_2024_MS.pdf',
    uploadedBy: 'user-admin',
    createdAt: new Date(Date.now() - 3600000 * 72).toISOString()
  }
];

const DEFAULT_SAVES: SavedPaper[] = [
  {
    id: 'save-1',
    userId: 'user-alex',
    paperId: 'paper-chem-2022',
    savedAt: new Date(Date.now() - 3600000 * 48).toISOString()
  }
];

const DEFAULT_MISTAKES: Mistake[] = [
  {
    id: 'mistake-1',
    userId: 'user-alex',
    paperId: 'paper-phys-2023',
    questionId: 'Q15',
    questionText: 'Derive the expression for the torque on a magnetic dipole placed in a uniform magnetic field.',
    notes: 'Confused with the cross product direction; wrote sine instead of cosine and got the negative sign wrong during derivation.',
    weakTopic: 'Magnetic Properties of Matter',
    resolved: false,
    createdAt: new Date(Date.now() - 3600000 * 10).toISOString()
  }
];

const DEFAULT_ACTIVITIES: RevisionActivity[] = [
  {
    id: 'act-1',
    userId: 'user-alex',
    paperId: 'paper-phys-2023',
    completed: false,
    progress: 45,
    timeSpent: 40,
    timestamp: new Date(Date.now() - 3600000 * 1).toISOString()
  },
  {
    id: 'act-2',
    userId: 'user-alex',
    paperId: 'paper-math-2024',
    completed: true,
    progress: 100,
    score: 92,
    timeSpent: 165,
    timestamp: new Date(Date.now() - 3600000 * 12).toISOString()
  }
];

const DEFAULT_ANALYTICS: AnalyticsSummary = {
  totalPapersIndexed: 12450,
  activeUsersOnline: 892,
  paperViews: {
    'paper-phys-2024': 1420,
    'paper-math-2024': 1890,
    'paper-phys-2023': 950,
    'paper-chem-2022': 670,
    'paper-bio-mock-genetics': 340
  },
  downloads: {
    'paper-phys-2024': 412,
    'paper-math-2024': 567,
    'paper-phys-2023': 204,
    'paper-chem-2022': 189,
    'paper-bio-mock-genetics': 82
  },
  saves: {
    'paper-chem-2022': 42,
    'paper-math-2024': 120,
    'paper-phys-2024': 98
  },
  revisionStats: {
    accuracyTrend: [72, 74, 73, 76, 78.5],
    completedPapersCount: 34,
    questionsAttemptedCount: 1248
  }
};

// Lazy initialization of Supabase SDK according to direct instruction guidelines
let supabaseClient: any = null;

export function getSupabase() {
  if (!supabaseClient) {
    const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (supabaseUrl && supabaseKey) {
      try {
        supabaseClient = createClient(supabaseUrl, supabaseKey, {
          auth: {
            persistSession: false
          }
        });
        console.log("-----------------------------------------");
        console.log("🌟 Live Supabase PostgreSQL database active!");
        console.log(`📡 URL: ${supabaseUrl}`);
        console.log("-----------------------------------------");
      } catch (e) {
        console.warn("⚠️ Failed to initialize Supabase client:", e);
      }
    } else {
      console.log("Supabase parameters empty. Running with File Systems central workspace database.");
    }
  }
  return supabaseClient;
}

export class DatabaseStore {
  private data: DatabaseSchema;

  constructor() {
    this.data = {
      users: [...DEFAULT_USERS],
      subjects: [...DEFAULT_SUBJECTS],
      papers: [...DEFAULT_PAPERS],
      saves: [...DEFAULT_SAVES],
      mistakes: [...DEFAULT_MISTAKES],
      activities: [...DEFAULT_ACTIVITIES],
      analytics: { ...DEFAULT_ANALYTICS }
    };
    this.init();
  }

  private init() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        this.data = {
          users: parsed.users || [...DEFAULT_USERS],
          subjects: parsed.subjects || [...DEFAULT_SUBJECTS],
          papers: parsed.papers || [...DEFAULT_PAPERS],
          saves: parsed.saves || [...DEFAULT_SAVES],
          mistakes: parsed.mistakes || [...DEFAULT_MISTAKES],
          activities: parsed.activities || [...DEFAULT_ACTIVITIES],
          analytics: parsed.analytics || { ...DEFAULT_ANALYTICS }
        };
      } catch (err) {
        console.error('Error loading DB file, rebuilding with defaults:', err);
        this.save();
      }
    } else {
      this.save();
    }
  }

  private save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to save local db file data:', err);
    }
  }

  // ==========================================
  // REAL SUPABASE / POSTGRES OR FALLBACK DATA ENGINE
  // ==========================================

  // Users
  async getUsers(): Promise<User[]> {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('users').select('*');
      if (!error && data) {
        return data.map((u: any) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          avatar: u.avatar,
          createdAt: u.created_at
        }));
      }
    }
    return this.data.users;
  }

  async getUserById(id: string): Promise<User | null> {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('users').select('*').eq('id', id).single();
      if (!error && data) {
        return {
          id: data.id,
          name: data.name,
          email: data.email,
          role: data.role,
          avatar: data.avatar,
          createdAt: data.created_at
        };
      }
    }
    return this.data.users.find(u => u.id === id) || null;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('users').select('*').eq('email', email.trim().toLowerCase()).single();
      if (!error && data) {
        return {
          id: data.id,
          name: data.name,
          email: data.email,
          role: data.role,
          avatar: data.avatar,
          createdAt: data.created_at
        };
      }
    }
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  }

  async createUser(user: Omit<User, 'id' | 'createdAt'>): Promise<User> {
    const id = 'user-' + Math.random().toString(36).substr(2, 9);
    const createdAt = new Date().toISOString();
    const newUser: User = { ...user, id, createdAt };

    const supabase = getSupabase();
    if (supabase) {
      const { error } = await supabase.from('users').insert({
        id,
        name: user.name,
        email: user.email.toLowerCase(),
        role: user.role,
        avatar: user.avatar,
        created_at: createdAt
      });
      if (error) console.error("Supabase user registration error:", error);
    }

    this.data.users.push(newUser);
    this.save();
    return newUser;
  }

  async updateUserRole(id: string, role: 'admin' | 'student'): Promise<User | null> {
    const supabase = getSupabase();
    if (supabase) {
      await supabase.from('users').update({ role }).eq('id', id);
    }

    const user = this.data.users.find(u => u.id === id);
    if (user) {
      user.role = role;
      this.save();
    }
    return user || null;
  }

  // Subjects
  async getSubjects(): Promise<Subject[]> {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('subjects').select('*');
      if (!error && data && data.length > 0) {
        return data.map((s: any) => ({
          id: s.id,
          name: s.name,
          stream: s.stream,
          class: s.class,
          icon: s.icon
        }));
      }
    }
    return this.data.subjects;
  }

  async createSubject(subj: Subject): Promise<Subject> {
    const supabase = getSupabase();
    if (supabase) {
      await supabase.from('subjects').insert({
        id: subj.id,
        name: subj.name,
        stream: subj.stream,
        class: subj.class,
        icon: subj.icon
      });
    }
    
    this.data.subjects.push(subj);
    this.save();
    return subj;
  }

  // Papers
  async getPapers(): Promise<Paper[]> {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('papers').select('*');
      if (!error && data) {
        return data.map((p: any) => ({
          id: p.id,
          subjectId: p.subject_id,
          title: p.title,
          year: p.year,
          set: p.set,
          class: p.class,
          stream: p.stream,
          difficulty: p.difficulty,
          marks: p.marks,
          duration: p.duration,
          fileUrl: p.file_url,
          markingSchemeUrl: p.marking_scheme_url,
          uploadedBy: p.uploaded_by,
          createdAt: p.created_at
        }));
      }
    }
    return this.data.papers;
  }

  async getPaperById(id: string): Promise<Paper | null> {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('papers').select('*').eq('id', id).single();
      if (!error && data) {
        return {
          id: data.id,
          subjectId: data.subject_id,
          title: data.title,
          year: data.year,
          set: data.set,
          class: data.class,
          stream: data.stream,
          difficulty: data.difficulty,
          marks: data.marks,
          duration: data.duration,
          fileUrl: data.file_url,
          markingSchemeUrl: data.marking_scheme_url,
          uploadedBy: data.uploaded_by,
          createdAt: data.created_at
        };
      }
    }
    return this.data.papers.find(p => p.id === id) || null;
  }

  async createPaper(paper: Omit<Paper, 'id' | 'createdAt'>): Promise<Paper> {
    const id = 'paper-' + Math.random().toString(36).substr(2, 9);
    const createdAt = new Date().toISOString();
    const newPaper: Paper = { ...paper, id, createdAt };

    const supabase = getSupabase();
    if (supabase) {
      const { error } = await supabase.from('papers').insert({
        id,
        subject_id: paper.subjectId,
        title: paper.title,
        year: paper.year,
        set: paper.set,
        class: paper.class,
        stream: paper.stream,
        difficulty: paper.difficulty,
        marks: paper.marks,
        duration: paper.duration,
        file_url: paper.fileUrl,
        marking_scheme_url: paper.markingSchemeUrl,
        uploaded_by: paper.uploadedBy,
        created_at: createdAt
      });
      if (error) console.error("Supabase insert paper error:", error);
    }

    this.data.papers.push(newPaper);
    this.data.analytics.totalPapersIndexed += 1;
    this.save();
    return newPaper;
  }

  async updatePaper(id: string, updates: Partial<Paper>): Promise<Paper | null> {
    const supabase = getSupabase();
    if (supabase) {
      const mappedUpdates: any = {};
      if (updates.title !== undefined) mappedUpdates.title = updates.title;
      if (updates.year !== undefined) mappedUpdates.year = updates.year;
      if (updates.set !== undefined) mappedUpdates.set = updates.set;
      if (updates.class !== undefined) mappedUpdates.class = updates.class;
      if (updates.stream !== undefined) mappedUpdates.stream = updates.stream;
      if (updates.difficulty !== undefined) mappedUpdates.difficulty = updates.difficulty;
      if (updates.marks !== undefined) mappedUpdates.marks = updates.marks;
      if (updates.duration !== undefined) mappedUpdates.duration = updates.duration;
      if (updates.fileUrl !== undefined) mappedUpdates.file_url = updates.fileUrl;
      if (updates.markingSchemeUrl !== undefined) mappedUpdates.marking_scheme_url = updates.markingSchemeUrl;

      await supabase.from('papers').update(mappedUpdates).eq('id', id);
    }

    const idx = this.data.papers.findIndex(p => p.id === id);
    if (idx !== -1) {
      this.data.papers[idx] = { ...this.data.papers[idx], ...updates };
      this.save();
      return this.data.papers[idx];
    }
    return null;
  }

  async deletePaper(id: string): Promise<Paper | null> {
    const supabase = getSupabase();
    if (supabase) {
      await supabase.from('papers').delete().eq('id', id);
    }

    const idx = this.data.papers.findIndex(p => p.id === id);
    if (idx !== -1) {
      const deletedPaper = this.data.papers.splice(idx, 1)[0];
      this.data.analytics.totalPapersIndexed = Math.max(0, this.data.analytics.totalPapersIndexed - 1);
      this.save();
      return deletedPaper;
    }
    return null;
  }

  // Saves (Saved Papers)
  async getSavedPapers(userId: string): Promise<SavedPaper[]> {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('saved_papers').select('*').eq('user_id', userId);
      if (!error && data) {
        return data.map((s: any) => ({
          id: s.id,
          userId: s.user_id,
          paperId: s.paper_id,
          savedAt: s.saved_at
        }));
      }
    }
    return this.data.saves.filter(s => s.userId === userId);
  }

  async toggleSavePaper(userId: string, paperId: string): Promise<{ saved: boolean }> {
    const supabase = getSupabase();
    if (supabase) {
      const { data: existing } = await supabase.from('saved_papers').select('*').eq('user_id', userId).eq('paper_id', paperId);
      if (existing && existing.length > 0) {
        await supabase.from('saved_papers').delete().eq('user_id', userId).eq('paper_id', paperId);
        return { saved: false };
      } else {
        const id = 'save-' + Math.random().toString(36).substr(2, 9);
        await supabase.from('saved_papers').insert({
          id,
          user_id: userId,
          paper_id: paperId,
          saved_at: new Date().toISOString()
        });
        return { saved: true };
      }
    }

    const idx = this.data.saves.findIndex(s => s.userId === userId && s.paperId === paperId);
    if (idx !== -1) {
      this.data.saves.splice(idx, 1);
      this.save();
      return { saved: false };
    } else {
      const id = 'save-' + Math.random().toString(36).substr(2, 9);
      this.data.saves.push({
        id,
        userId,
        paperId,
        savedAt: new Date().toISOString()
      });
      this.save();
      return { saved: true };
    }
  }

  // Mistakes
  async getMistakes(userId: string): Promise<Mistake[]> {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('mistakes').select('*').eq('user_id', userId);
      if (!error && data) {
        return data.map((m: any) => ({
          id: m.id,
          userId: m.user_id,
          paperId: m.paper_id,
          questionId: m.question_id,
          questionText: m.question_text,
          notes: m.notes,
          weakTopic: m.weak_topic,
          resolved: m.resolved,
          createdAt: m.created_at
        }));
      }
    }
    return this.data.mistakes.filter(m => m.userId === userId);
  }

  async addMistake(userId: string, mistake: Omit<Mistake, 'id' | 'userId' | 'createdAt' | 'resolved'>): Promise<Mistake> {
    const id = 'mistake-' + Math.random().toString(36).substr(2, 9);
    const createdAt = new Date().toISOString();
    const newMistake: Mistake = {
      ...mistake,
      id,
      userId,
      resolved: false,
      createdAt
    };

    const supabase = getSupabase();
    if (supabase) {
      await supabase.from('mistakes').insert({
        id,
        user_id: userId,
        paper_id: mistake.paperId,
        question_id: mistake.questionId,
        question_text: mistake.questionText,
        notes: mistake.notes || '',
        weak_topic: mistake.weakTopic || '',
        resolved: false,
        created_at: createdAt
      });
    }

    this.data.mistakes.push(newMistake);
    this.save();
    return newMistake;
  }

  async resolveMistake(userId: string, id: string, resolved: boolean): Promise<Mistake | null> {
    const supabase = getSupabase();
    if (supabase) {
      await supabase.from('mistakes').update({ resolved }).eq('id', id).eq('user_id', userId);
    }

    const mistake = this.data.mistakes.find(m => m.id === id && m.userId === userId);
    if (mistake) {
      mistake.resolved = resolved;
      this.save();
    }
    return mistake || null;
  }

  async deleteMistake(userId: string, id: string): Promise<Mistake | null> {
    const supabase = getSupabase();
    if (supabase) {
      await supabase.from('mistakes').delete().eq('id', id).eq('user_id', userId);
    }

    const idx = this.data.mistakes.findIndex(m => m.id === id && m.userId === userId);
    if (idx !== -1) {
      const removed = this.data.mistakes.splice(idx, 1)[0];
      this.save();
      return removed;
    }
    return null;
  }

  // Revision activities
  async getActivities(userId: string): Promise<RevisionActivity[]> {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('revision_activity').select('*').eq('user_id', userId);
      if (!error && data) {
        return data.map((a: any) => ({
          id: a.id,
          userId: a.user_id,
          paperId: a.paper_id,
          progress: a.progress,
          completed: a.completed,
          score: a.score,
          timeSpent: a.time_spent,
          timestamp: a.updated_at
        }));
      }
    }
    return this.data.activities;
  }

  async saveActivityProgress(userId: string, paperId: string, progress: number, completed: boolean, stats?: { score?: number; timeSpent?: number }): Promise<RevisionActivity> {
    const timestamp = new Date().toISOString();
    
    const supabase = getSupabase();
    if (supabase) {
      const { data: existing } = await supabase.from('revision_activity').select('*').eq('user_id', userId).eq('paper_id', paperId);
      if (existing && existing.length > 0) {
        const payload: any = {
          progress,
          completed,
          updated_at: timestamp
        };
        if (stats?.score !== undefined) payload.score = stats.score;
        if (stats?.timeSpent !== undefined) payload.time_spent = (existing[0].time_spent || 0) + stats.timeSpent;

        await supabase.from('revision_activity').update(payload).eq('user_id', userId).eq('paper_id', paperId);
      } else {
        const id = 'act-' + Math.random().toString(36).substr(2, 9);
        await supabase.from('revision_activity').insert({
          id,
          user_id: userId,
          paper_id: paperId,
          progress,
          completed,
          score: stats?.score,
          time_spent: stats?.timeSpent || 10,
          updated_at: timestamp
        });
      }
    }

    let act = this.data.activities.find(a => a.userId === userId && a.paperId === paperId);
    if (act) {
      act.progress = progress;
      act.completed = completed;
      act.timestamp = timestamp;
      if (stats?.score !== undefined) act.score = stats.score;
      if (stats?.timeSpent !== undefined) act.timeSpent = (act.timeSpent || 0) + stats.timeSpent;
    } else {
      act = {
        id: 'act-' + Math.random().toString(36).substr(2, 9),
        userId,
        paperId,
        progress,
        completed,
        timestamp,
        score: stats?.score,
        timeSpent: stats?.timeSpent || 10
      };
      this.data.activities.push(act);
    }
    this.save();
    return act;
  }

  // Analytics
  async getAnalytics(): Promise<any> {
    const papers = await this.getPapers();
    const users = await this.getUsers();
    
    const baseAnalytics = {
      ...this.data.analytics,
      totalPapersIndexed: papers.length * 12 + 12000, // keep realistic count aesthetic
      totalUsers: users.length,
      totalPapers: papers.length,
      totalMistakes: this.data.mistakes.length
    };
    return baseAnalytics;
  }

  registerView(paperId: string) {
    this.data.analytics.paperViews[paperId] = (this.data.analytics.paperViews[paperId] || 0) + 1;
    this.save();
  }

  registerDownload(paperId: string) {
    this.data.analytics.downloads[paperId] = (this.data.analytics.downloads[paperId] || 0) + 1;
    this.save();
  }
}

export const db = new DatabaseStore();
