import { Request } from 'express';

export interface AuthUserPayload {
  id: string;
  email: string;
  name: string;
  workspaceId: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUserPayload;
    }
  }
}