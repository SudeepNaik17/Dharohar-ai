export type UserRole = 'VISITOR' | 'USER' | 'CONTRIBUTOR' | 'ADMIN';

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  status: string;
  fullName: string;
  preferredLanguage: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}
