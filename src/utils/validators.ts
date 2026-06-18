export const isRequired = (value: any): string | null => {
  if (value === null || value === undefined) return '此字段为必填项';
  if (typeof value === 'string' && value.trim() === '') return '此字段为必填项';
  if (Array.isArray(value) && value.length === 0) return '请至少选择一项';
  return null;
};

export const isEmail = (value: string): string | null => {
  if (!value) return null;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(value) ? null : '请输入有效的邮箱地址';
};

export const isPhone = (value: string): string | null => {
  if (!value) return null;
  const phoneRegex = /^1[3-9]\d{9}$/;
  return phoneRegex.test(value) ? null : '请输入有效的手机号码';
};

export const isUsername = (value: string): string | null => {
  if (!value) return null;
  const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
  return usernameRegex.test(value) ? null : '用户名需为3-20位字母、数字或下划线';
};

export const isPassword = (value: string): string | null => {
  if (!value) return null;
  if (value.length < 6) return '密码至少需要6位字符';
  if (value.length > 32) return '密码不能超过32位字符';
  return null;
};

export const isStrongPassword = (value: string): string | null => {
  if (!value) return null;
  if (value.length < 8) return '密码至少需要8位字符';
  const hasLetter = /[a-zA-Z]/.test(value);
  const hasNumber = /[0-9]/.test(value);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(value);
  if (!hasLetter || !hasNumber || !hasSpecial) {
    return '密码需包含字母、数字和特殊字符';
  }
  return null;
};

export const isMinLength = (min: number) => (value: string): string | null => {
  if (!value) return null;
  return value.length >= min ? null : `至少需要${min}个字符`;
};

export const isMaxLength = (max: number) => (value: string): string | null => {
  if (!value) return null;
  return value.length <= max ? null : `最多允许${max}个字符`;
};

export const isLengthBetween = (min: number, max: number) => (value: string): string | null => {
  if (!value) return null;
  if (value.length < min) return `至少需要${min}个字符`;
  if (value.length > max) return `最多允许${max}个字符`;
  return null;
};

export const isNumber = (value: any): string | null => {
  if (value === null || value === undefined || value === '') return null;
  return isNaN(Number(value)) ? '请输入有效的数字' : null;
};

export const isPositiveNumber = (value: any): string | null => {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  if (isNaN(num)) return '请输入有效的数字';
  return num > 0 ? null : '请输入大于0的数字';
};

export const isNonNegativeNumber = (value: any): string | null => {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  if (isNaN(num)) return '请输入有效的数字';
  return num >= 0 ? null : '请输入非负数';
};

export const isInteger = (value: any): string | null => {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  if (isNaN(num)) return '请输入有效的数字';
  return Number.isInteger(num) ? null : '请输入整数';
};

export const isRange = (min: number, max: number) => (value: any): string | null => {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  if (isNaN(num)) return '请输入有效的数字';
  if (num < min) return `不能小于${min}`;
  if (num > max) return `不能大于${max}`;
  return null;
};

export const isPercent = (value: any): string | null => {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  if (isNaN(num)) return '请输入有效的百分比';
  if (num < 0) return '百分比不能小于0';
  if (num > 100) return '百分比不能大于100';
  return null;
};

export const isDate = (value: string): string | null => {
  if (!value) return null;
  const date = new Date(value);
  return isNaN(date.getTime()) ? '请输入有效的日期' : null;
};

export const isFutureDate = (value: string): string | null => {
  if (!value) return null;
  const date = new Date(value);
  if (isNaN(date.getTime())) return '请输入有效的日期';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date >= today ? null : '请选择未来日期';
};

export const isMatch = (field: string, message: string = '两次输入不一致') => (
  value: string,
  formData?: Record<string, any>
): string | null => {
  if (!value || !formData) return null;
  return value === formData[field] ? null : message;
};

export const validate = (
  value: any,
  rules: Array<(value: any, formData?: Record<string, any>) => string | null>,
  formData?: Record<string, any>
): string | null => {
  for (const rule of rules) {
    const error = rule(value, formData);
    if (error) return error;
  }
  return null;
};

export const validateForm = <T extends Record<string, any>>(
  formData: T,
  schema: Record<keyof T, Array<(value: any, formData?: T) => string | null>>
): Partial<Record<keyof T, string>> => {
  const errors: Partial<Record<keyof T, string>> = {};
  (Object.keys(schema) as Array<keyof T>).forEach((field) => {
    const rules = schema[field];
    const error = validate(formData[field], rules, formData);
    if (error) errors[field] = error;
  });
  return errors;
};
