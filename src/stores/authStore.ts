import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, UserRole } from '@/types';
import { users, testAccounts } from '@/mocks/users';

interface AuthStore {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (username: string, password: string, role?: UserRole) => Promise<void>;
  logout: () => void;
  getTestAccounts: () => typeof testAccounts;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      getTestAccounts: () => testAccounts,

      login: async (username, password, role) => {
        await new Promise((resolve) => setTimeout(resolve, 500));

        const matchedAccount = testAccounts.find(
          (acc) => acc.username === username && acc.password === password
        );

        if (!matchedAccount) {
          throw new Error('用户名或密码错误');
        }

        if (role && matchedAccount.role !== role) {
          throw new Error('角色不匹配');
        }

        const user = users.find((u) => u.username === username);

        if (!user) {
          throw new Error('用户不存在');
        }

        const token = `token-${user.id}-${Date.now()}`;

        set({
          user,
          token,
          isAuthenticated: true,
        });
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });
      },
    }),
    {
      name: 'training-auth-storage',
    }
  )
);
