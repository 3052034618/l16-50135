export interface Certificate {
  id: string;
  certificateNo: string;
  userId: string;
  courseId: string;
  courseTitle: string;
  userName: string;
  userDepartment: string;
  issueDate: string;
  validUntil: string;
  score: number;
  isExpired: boolean;
  qrCode?: string;
  template: string;
}

export interface CertificateTemplate {
  id: string;
  name: string;
  description?: string;
  backgroundColor: string;
  borderColor: string;
  titleColor: string;
  textColor: string;
  logoUrl?: string;
  sealUrl?: string;
  createdAt: string;
}

export interface GenerateCertificateParams {
  userId: string;
  courseId: string;
  courseTitle: string;
  userName: string;
  userDepartment: string;
  score: number;
  validityMonths?: number;
  template?: string;
}
