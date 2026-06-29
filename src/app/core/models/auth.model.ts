import { User } from './user.model';

export interface LoginRequest {
  username: string;
  password: string;
  expiresInMins?: number;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthUser extends User, AuthTokens {}

export interface StoredAuth {
  accessToken: string;
  refreshToken: string;
  user: User;
}
