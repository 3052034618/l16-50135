import type { UserRole } from './user';

export type CourseType = 'compliance' | 'skill' | 'onboarding' | 'management';

export type CourseStatus = 'draft' | 'published' | 'archived';

export type CourseRequirement = 'required' | 'optional';

export type MaterialType = 'video' | 'document' | 'pdf' | 'ppt';

export type QuestionType = 'single' | 'multiple' | 'boolean';

export interface Material {
  id: string;
  title: string;
  type: MaterialType;
  url: string;
  duration?: number;
  fileSize?: number;
  order: number;
}

export interface Chapter {
  id: string;
  title: string;
  order: number;
  materials: Material[];
  isCompleted?: boolean;
}

export interface Option {
  key: string;
  content: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  content: string;
  options: Option[];
  correctAnswer: string | string[];
  score: number;
  explanation?: string;
  order: number;
}

export interface Quiz {
  id: string;
  courseId: string;
  questions: Question[];
  durationMinutes: number;
  totalScore: number;
  passScore: number;
  allowRetake: boolean;
  maxRetakes: number;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  coverImage?: string;
  type: CourseType;
  category: string;
  requirement: CourseRequirement;
  status: CourseStatus;
  isCompliance: boolean;
  validityPeriodMonths?: number;
  estimatedDuration: number;
  creatorId: string;
  departmentIds: string[];
  roleIds?: UserRole[];
  deadline?: string;
  chapters: Chapter[];
  quiz: Quiz;
  passScore: number;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export interface CourseFormData {
  title: string;
  description: string;
  coverImage?: string;
  type: CourseType;
  category: string;
  requirement: CourseRequirement;
  isCompliance: boolean;
  validityPeriodMonths?: number;
  estimatedDuration: number;
  departmentIds: string[];
  roleIds?: UserRole[];
  deadline?: string;
  passScore: number;
}
