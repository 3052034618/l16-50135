import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Certificate } from '@/types';
import { certificates as mockCertificates } from '@/mocks/certificates';
import { users } from '@/mocks/users';
import { departments } from '@/mocks/departments';
import { useAuthStore } from './authStore';
import { useCourseStore } from './courseStore';

interface CertificateStore {
  certificates: Certificate[];

  getMyCertificates: (userId?: string) => Certificate[];
  getCertificateById: (id: string) => Certificate | undefined;
  getCertificateByNo: (certificateNo: string) => Certificate | undefined;
  issueCertificate: (userId: string, courseId: string, score: number) => Certificate | null;
  checkExpiry: (daysThreshold?: number) => { expiring: Certificate[]; expired: Certificate[] };
  verifyCertificate: (certificateNo: string) => Certificate | null;
  getCertificatesByCourse: (courseId: string) => Certificate[];
  getCertificatesByDepartment: (departmentId: string) => Certificate[];
  getUserCertificateCount: (userId: string) => number;
}

const generateId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

const generateCertificateNo = (type: string, year: number) => {
  const typeCode = type.toUpperCase().substring(0, 4);
  const random = Math.floor(1000 + Math.random() * 9000);
  return `CERT-${typeCode}-${year}-${random}`;
};

const getTemplateByCourseType = (courseType: string): string => {
  const map: Record<string, string> = {
    compliance: 'standard-compliance',
    skill: 'skill-standard',
    onboarding: 'onboarding',
    management: 'leadership',
  };
  return map[courseType] || 'standard';
};

export const useCertificateStore = create<CertificateStore>()(
  persist(
    (set, get) => ({
      certificates: mockCertificates,

      getMyCertificates: (userId) => {
        const uid = userId || useAuthStore.getState().user?.id;
        if (!uid) return [];
        return get().certificates
          .filter((c) => c.userId === uid)
          .sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime());
      },

      getCertificateById: (id) => get().certificates.find((c) => c.id === id),

      getCertificateByNo: (certificateNo) =>
        get().certificates.find((c) => c.certificateNo === certificateNo),

      issueCertificate: (userId, courseId, score) => {
        const existing = get().certificates.find((c) => c.userId === userId && c.courseId === courseId);
        if (existing) return existing;

        const user = users.find((u) => u.id === userId);
        if (!user) return null;

        const course = useCourseStore.getState().getCourseById(courseId);
        if (!course) return null;

        const department = departments.find((d) => d.id === user.departmentId);

        const now = new Date();
        const issueDate = now.toISOString().split('T')[0];
        const validMonths = course.validityPeriodMonths || 24;
        const validUntilDate = new Date(now);
        validUntilDate.setMonth(validUntilDate.getMonth() + validMonths);
        const validUntil = validUntilDate.toISOString().split('T')[0];

        const newCert: Certificate = {
          id: generateId('cert'),
          certificateNo: generateCertificateNo(course.type, now.getFullYear()),
          userId,
          courseId,
          courseTitle: course.title,
          userName: user.name,
          userDepartment: department?.name || '未知部门',
          issueDate,
          validUntil,
          score,
          isExpired: false,
          template: getTemplateByCourseType(course.type),
          qrCode: `https://verify.company.com/cert?no=${generateCertificateNo(course.type, now.getFullYear())}`,
        };

        set((state) => ({ certificates: [newCert, ...state.certificates] }));
        return newCert;
      },

      checkExpiry: (daysThreshold = 30) => {
        const now = new Date();
        const thresholdDate = new Date(now);
        thresholdDate.setDate(thresholdDate.getDate() + daysThreshold);

        const expired: Certificate[] = [];
        const expiring: Certificate[] = [];

        get().certificates.forEach((cert) => {
          const validUntil = new Date(cert.validUntil);
          if (validUntil < now) {
            expired.push(cert);
          } else if (validUntil <= thresholdDate) {
            expiring.push(cert);
          }
        });

        return { expiring, expired };
      },

      verifyCertificate: (certificateNo) => {
        const cert = get().getCertificateByNo(certificateNo);
        if (!cert) return null;

        const now = new Date();
        const validUntil = new Date(cert.validUntil);
        const isExpired = validUntil < now;

        if (isExpired !== cert.isExpired) {
          set((state) => ({
            certificates: state.certificates.map((c) =>
              c.id === cert.id ? { ...c, isExpired } : c
            ),
          }));
          return { ...cert, isExpired };
        }

        return cert;
      },

      getCertificatesByCourse: (courseId) =>
        get().certificates.filter((c) => c.courseId === courseId),

      getCertificatesByDepartment: (departmentId) => {
        const deptUsers = users.filter((u) => u.departmentId === departmentId).map((u) => u.id);
        return get().certificates.filter((c) => deptUsers.includes(c.userId));
      },

      getUserCertificateCount: (userId) =>
        get().certificates.filter((c) => c.userId === userId && !c.isExpired).length,
    }),
    {
      name: 'training-certificate-storage',
    }
  )
);
