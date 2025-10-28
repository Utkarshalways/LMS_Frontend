// src/types/course.ts
export interface ContentItem {
  // Define as needed
}

export interface Module {
  moduleId: number;
  title: string;
  description: string;
  courseId: number;
  contentItems: ContentItem[];
}

export interface Assignment {
  assignmentId: number;
  title: string;
  description: string;
  courseId: number;
}

export interface Test {
  testId: number;
  title: string;
  courseId: number;
}

export interface Enrollment {
  enrollmentId: number;
  courseId: number;
  userId: string;
  status: string;
}

export interface Course {
  courseId: number;
  title: string;
  description: string;
  isPublished: boolean;
  modules: Module[];
  assignments: Assignment[];
  tests: Test[];
  enrollments: Enrollment[];
  createdBy: string | null;
  createdAt: string;
  updatedAt: string | null;
}



export interface User {
  userId: string;
  username: string;
  email: string;
  roles: string[];
}



