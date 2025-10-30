import React from 'react';
import { Link } from 'react-router-dom';  // For navigation, though wrapping externally
import type { Course } from '../../types/course';  // Import your existing Course type

interface CourseCardProps {
  course: Course;  //
}

// Functional component with typed props
const CourseCard: React.FC<CourseCardProps> = ({ course }) => {
  const { title, description, createdBy, createdAt, modules } = course;  // Type-safe destructuring

  return (
    <div className='w-full bg-white cursor-pointer flex flex-col justify-end max-h-full '>
      <div className='text-xl font-semibold mb-1'>{title}</div> 
      <div className='mt-1 text-gray-600'>{description}</div>  
      <div className='text-sm text-neutral-400 mt-1 flex justify-between'>  
        <span>Created by: <span className='font-bold'>{createdBy}</span></span>
        <span>Created at: {createdAt ? createdAt.substring(0, 10) : '-'}</span>
      </div>
      <div className='mt-4'>
        <span className='font-bold'>Modules:</span>
        {modules?.length ? (
          <ul className='list-disc list-inside ml-4 mt-2'>
            {modules.map((mod) => (
              <li key={mod.moduleId} className='text-gray-600'>{mod.title}</li> 
            ))}
          </ul>
        ) : (
          <div className='ml-4 text-gray-400'>No modules.</div>
        )}
      </div>
    </div>
  );
};

export default CourseCard;
