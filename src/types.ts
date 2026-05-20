/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'student';
  avatar: string;
  createdAt: string;
}

export interface Subject {
  id: string;
  name: string;
  stream: 'Science' | 'Commerce' | 'Humanities' | 'General';
  class: '9' | '10' | '11' | '12';
  icon: string; // lucide icon name
}

export interface Paper {
  id: string;
  subjectId: string;
  title: string;
  year: number;
  set: string;
  class: '10' | '12';
  stream: 'Science' | 'Commerce' | 'Humanities' | 'General';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  marks: number;
  duration: number; // in minutes
  fileUrl: string;
  markingSchemeUrl?: string;
  uploadedBy: string; // user id
  createdAt: string;
}

export interface SavedPaper {
  id: string;
  userId: string;
  paperId: string;
  savedAt: string;
}

export interface Mistake {
  id: string;
  userId: string;
  paperId: string;
  questionId: string; // e.g. "Q15"
  questionText: string;
  notes: string;
  weakTopic?: string;
  resolved: boolean;
  createdAt: string;
}

export interface RevisionActivity {
  id: string;
  userId: string;
  paperId: string;
  completed: boolean;
  progress: number; // 0 to 100
  score?: number; // e.g. 92
  timeSpent?: number; // in minutes
  timestamp: string;
}

export interface AnalyticsSummary {
  totalPapersIndexed: number;
  activeUsersOnline: number;
  paperViews: Record<string, number>;
  downloads: Record<string, number>;
  saves: Record<string, number>;
  revisionStats?: {
    accuracyTrend: number[];
    completedPapersCount: number;
    questionsAttemptedCount: number;
  };
}
