import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Course, CourseType, CourseStatus, CourseRequirement, Chapter, Material } from '@/types';
import { courses as mockCourses } from '@/mocks/courses';
import { departments } from '@/mocks/departments';

interface CourseFilters {
  type?: CourseType;
  status?: CourseStatus;
  requirement?: CourseRequirement;
  departmentId?: string;
  keyword?: string;
}

interface CourseStore {
  courses: Course[];
  filters: CourseFilters;
  setFilters: (filters: Partial<CourseFilters>) => void;
  resetFilters: () => void;
  getFilteredCourses: () => Course[];
  getCourseById: (id: string) => Course | undefined;
  createCourse: (course: Omit<Course, 'id' | 'createdAt' | 'updatedAt'>) => Course;
  updateCourse: (id: string, updates: Partial<Course>) => Course | undefined;
  deleteCourse: (id: string) => boolean;
  publishCourse: (id: string) => Course | undefined;
  archiveCourse: (id: string) => Course | undefined;
  assignCourse: (courseId: string, departmentIds: string[], userIds?: string[]) => boolean;
  addChapter: (courseId: string, chapter: Omit<Chapter, 'id'>) => Course | undefined;
  updateChapter: (courseId: string, chapterId: string, updates: Partial<Chapter>) => Course | undefined;
  deleteChapter: (courseId: string, chapterId: string) => Course | undefined;
  addMaterial: (courseId: string, chapterId: string, material: Omit<Material, 'id'>) => Course | undefined;
  getCoursesByDepartment: (departmentId: string) => Course[];
  getCoursesByType: (type: CourseType) => Course[];
}

const generateId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

export const useCourseStore = create<CourseStore>()(
  persist(
    (set, get) => ({
      courses: mockCourses,
      filters: {},

      setFilters: (filters) => set((state) => ({ filters: { ...state.filters, ...filters } })),

      resetFilters: () => set({ filters: {} }),

      getFilteredCourses: () => {
        const { courses, filters } = get();
        return courses.filter((course) => {
          if (filters.type && course.type !== filters.type) return false;
          if (filters.status && course.status !== filters.status) return false;
          if (filters.requirement && course.requirement !== filters.requirement) return false;
          if (filters.departmentId && !course.departmentIds.includes(filters.departmentId)) return false;
          if (filters.keyword) {
            const kw = filters.keyword.toLowerCase();
            if (
              !course.title.toLowerCase().includes(kw) &&
              !course.description.toLowerCase().includes(kw) &&
              !course.category.toLowerCase().includes(kw)
            ) {
              return false;
            }
          }
          return true;
        });
      },

      getCourseById: (id) => get().courses.find((c) => c.id === id),

      createCourse: (courseData) => {
        const newCourse: Course = {
          ...courseData,
          id: generateId('course'),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set((state) => ({ courses: [newCourse, ...state.courses] }));
        return newCourse;
      },

      updateCourse: (id, updates) => {
        let updated: Course | undefined;
        set((state) => ({
          courses: state.courses.map((c) => {
            if (c.id === id) {
              updated = { ...c, ...updates, updatedAt: new Date().toISOString() };
              return updated;
            }
            return c;
          }),
        }));
        return updated;
      },

      deleteCourse: (id) => {
        const exists = get().courses.some((c) => c.id === id);
        if (!exists) return false;
        set((state) => ({ courses: state.courses.filter((c) => c.id !== id) }));
        return true;
      },

      publishCourse: (id) => {
        return get().updateCourse(id, {
          status: 'published',
          publishedAt: new Date().toISOString(),
        });
      },

      archiveCourse: (id) => {
        return get().updateCourse(id, { status: 'archived' });
      },

      assignCourse: (courseId, departmentIds) => {
        const course = get().getCourseById(courseId);
        if (!course) return false;
        get().updateCourse(courseId, { departmentIds });
        return true;
      },

      addChapter: (courseId, chapterData) => {
        const course = get().getCourseById(courseId);
        if (!course) return undefined;

        const newChapter: Chapter = {
          ...chapterData,
          id: generateId('ch'),
        };

        return get().updateCourse(courseId, {
          chapters: [...course.chapters, newChapter],
        });
      },

      updateChapter: (courseId, chapterId, updates) => {
        const course = get().getCourseById(courseId);
        if (!course) return undefined;

        return get().updateCourse(courseId, {
          chapters: course.chapters.map((ch) =>
            ch.id === chapterId ? { ...ch, ...updates } : ch
          ),
        });
      },

      deleteChapter: (courseId, chapterId) => {
        const course = get().getCourseById(courseId);
        if (!course) return undefined;

        return get().updateCourse(courseId, {
          chapters: course.chapters.filter((ch) => ch.id !== chapterId),
        });
      },

      addMaterial: (courseId, chapterId, materialData) => {
        const course = get().getCourseById(courseId);
        if (!course) return undefined;

        const newMaterial: Material = {
          ...materialData,
          id: generateId('mat'),
        };

        return get().updateCourse(courseId, {
          chapters: course.chapters.map((ch) =>
            ch.id === chapterId
              ? { ...ch, materials: [...ch.materials, newMaterial] }
              : ch
          ),
        });
      },

      getCoursesByDepartment: (departmentId) =>
        get().courses.filter((c) => c.departmentIds.includes(departmentId)),

      getCoursesByType: (type) => get().courses.filter((c) => c.type === type),
    }),
    {
      name: 'training-course-storage',
    }
  )
);
