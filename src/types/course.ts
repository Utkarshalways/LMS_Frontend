export interface Module {
  moduleId: number;
  title: string;
}

export interface Course {
  courseId: number;
  title: string;
  description?: string;
  modules: Module[];
  createdBy?: string;
  createdAt?: string;
  isPublished?: boolean;
}
