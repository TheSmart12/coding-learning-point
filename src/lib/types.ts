export type TrackType = 'FRONTEND' | 'BACKEND' | 'DATABASE' | 'DEVOPS' | 'FULLSTACK' | 'AI' | 'MOBILE' | 'CLOUD';
export type DifficultyType = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';

export interface Lesson {
  id: string;
  title: string;
  slug: string;
  duration: string;
  content: string;
  starterCode?: string;
  order: number;
}

export interface Module {
  id: string;
  title: string;
  order: number;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  track: TrackType;
  difficulty: DifficultyType;
  duration: string;
  rating: number;
  modulesCount?: number;
  lessonsCount?: number;
  modules?: Module[];
}

export type CourseSummary = Pick<Course, 'id' | 'title' | 'slug' | 'description' | 'duration'> & {
  track: string;
  difficulty: string;
  modulesCount: number;
  accessPolicy?: string;
};

export interface ProjectTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  description: string;
  difficulty: DifficultyType;
  track: TrackType;
  techStack: string[];
  tasks: string[];
  starterRepo?: string;
  demoUrl?: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIdx: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  title: string;
  track: TrackType;
  passingScore: number;
  questions: QuizQuestion[];
}

export interface Certificate {
  code: string;
  recipientName: string;
  courseTitle: string;
  issuedAt: string;
  verifyUrl: string;
}
