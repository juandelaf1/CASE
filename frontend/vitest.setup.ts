import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

vi.mock('next-auth/react', () => ({
  useSession: () => ({ data: { user: { email: 'test@case.local', name: 'Test Operator', role: 'operator' } }, status: 'authenticated' }),
  SessionProvider: ({ children }: any) => children,
  signIn: vi.fn(),
  signOut: vi.fn(),
}));
