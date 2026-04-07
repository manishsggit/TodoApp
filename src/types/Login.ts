/**
 * Login Component Types
 */

export interface LoginProps {
  onLoginSuccess?: (email: string) => void;
  onSignUpPress?: () => void;
  onForgotPasswordPress?: () => void;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface LoginResponse {
  id: number;
  email: string;
  firstName: string;
  lastName?: string;
  gender?: string;
  image?: string;
  accessToken: string;
  refreshToken: string;
}
export interface ValidationError {
  field: 'email' | 'password';
  message: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  image: string;
}
