import { dayjs } from './date';

export const CERTIFICATE_PREFIX = 'CERT';

export const generateCertificateNo = (
  courseId?: string,
  userId?: string
): string => {
  const timestamp = Date.now();
  const datePart = dayjs().format('YYYYMMDD');
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();

  let hashPart = '';
  if (courseId && userId) {
    const combined = courseId + userId + timestamp;
    let hash = 0;
    for (let i = 0; i < combined.length; i++) {
      const char = combined.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    hashPart = Math.abs(hash).toString(36).substring(0, 4).toUpperCase().padStart(4, '0');
  } else {
    hashPart = Math.random().toString(36).substring(2, 6).toUpperCase().padStart(4, '0');
  }

  return `${CERTIFICATE_PREFIX}-${datePart}-${hashPart}${random}`;
};

export const parseCertificateNo = (
  certificateNo: string
): {
  prefix: string;
  date: string;
  isValidFormat: boolean;
} | null => {
  const pattern = /^CERT-(\d{8})-([A-Z0-9]{10})$/;
  const match = certificateNo.match(pattern);

  if (!match) return null;

  const [, dateStr] = match;
  const year = parseInt(dateStr.substring(0, 4), 10);
  const month = parseInt(dateStr.substring(4, 6), 10);
  const day = parseInt(dateStr.substring(6, 8), 10);

  const dateObj = new Date(year, month - 1, day);
  const isValidDate =
    dateObj.getFullYear() === year &&
    dateObj.getMonth() === month - 1 &&
    dateObj.getDate() === day;

  return {
    prefix: CERTIFICATE_PREFIX,
    date: `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`,
    isValidFormat: isValidDate,
  };
};

export const validateCertificateNo = (certificateNo: string): boolean => {
  const parsed = parseCertificateNo(certificateNo);
  return parsed !== null && parsed.isValidFormat;
};

export const generateQrContent = (
  certificateNo: string,
  verifyBaseUrl: string = 'https://verify.example.com'
): string => {
  return `${verifyBaseUrl}/certificate/${certificateNo}`;
};
