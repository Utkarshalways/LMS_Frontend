import React from 'react';
import type { Course } from '../../types/course';

interface CourseProgressDto {
  courseProgressId: number;
  userId: string;
  courseId: number;
  courseName: string;
  status: string;
  lastProgressTime: string;
  currentModuleId?: number;
  currentModuleName: string;
  percentComplete: number;
  moduleProgress: Array<any>;
}

interface CourseCardProps {
  course: Course;
  progress?: CourseProgressDto;
}

export const ProgressBar = ({ percent = 0 }) => (
  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded h-3">
    <div
      style={{ width: `${percent}%` }}
      className="bg-green-500 dark:bg-green-600 h-3 rounded transition-all"
    />
  </div>
);

const CourseCard: React.FC<CourseCardProps> = ({ course, progress }) => {
  const { title, description, createdBy, createdAt, modules } = course;
  return (
    <div className='flex-1 bg-white dark:bg-zinc-900 cursor-pointer flex flex-col justify-start h-full p-4 rounded dark:border-none border border-green-100'>
      <div className='text-xl font-semibold mb-1 text-gray-900 dark:text-gray-50'>{title}</div>
      <div className='mt-1 text-gray-600 dark:text-gray-300 line-clamp-2'>{description}</div>
      <div className='text-sm text-neutral-400 dark:text-neutral-400 mt-1 flex justify-between'>
        <span>
          Created by: <span className='font-bold text-gray-800 dark:text-gray-200'>{createdBy}</span>
        </span>
        <span>
          Created at: <span className="text-gray-500 dark:text-gray-400">{createdAt ? createdAt.substring(0, 10) : '-'}</span>
        </span>
      </div>
      <div className='mt-4'>
        <span className='font-bold text-gray-800 dark:text-gray-100'>Modules:</span>
        {modules?.length ? (
          <ul className='list-disc list-inside ml-4 mt-2'>
            {modules.map((mod) => (
              <li key={mod.moduleId} className='text-gray-600 dark:text-gray-300'>{mod.title}</li>
            ))}
          </ul>
        ) : (
          <div className='ml-4 text-gray-400 dark:text-gray-500'>No modules.</div>
        )}
      </div>
      {progress && (
        <div className="mt-4">
          <ProgressBar percent={progress.percentComplete ?? 0} />
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex flex-col">
            <span>{Math.round(progress.percentComplete) ?? 0}% complete</span>
            <span>Current module: <span className="text-gray-600 dark:text-gray-300">{progress.currentModuleName || "-"}</span></span>
            <span>Status: <span className="font-semibold text-green-700 dark:text-green-400">{progress.status}</span></span>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseCard;
