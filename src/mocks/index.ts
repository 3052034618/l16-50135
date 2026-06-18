export * from './departments';
export * from './users';
export * from './courses';
export * from './progress';
export * from './certificates';
export * from './notifications';

import { departments } from './departments';
import { users } from './users';
import { courses } from './courses';
import { learningProgress } from './progress';
import { certificates } from './certificates';
import { notifications } from './notifications';

export const mockData = {
  departments,
  users,
  courses,
  learningProgress,
  certificates,
  notifications,
};
