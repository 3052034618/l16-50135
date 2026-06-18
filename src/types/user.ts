export type UserRole = 'admin' | 'manager' | 'employee' | 'executive';

export type UserStatus = 'active' | 'inactive';

export interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  departmentId: string;
  departmentName?: string;
  position: string;
  avatar?: string;
  joinDate: string;
  status: UserStatus;
  createdAt: string;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: '系统管理员',
  manager: '培训经理',
  employee: '普通员工',
  executive: '企业管理层',
};

export interface Department {
  id: string;
  name: string;
  parentId?: string;
  managerId?: string;
  employeeCount: number;
  description?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (username: string, password: string, role: UserRole) => Promise<void>;
  logout: () => void;
}

export interface LoginForm {
  username: string;
  password: string;
  role: UserRole;
}
