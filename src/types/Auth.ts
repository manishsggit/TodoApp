export interface LoginProps {
  email: string;
  password: string;
}

export interface UpdatePasswordProps extends LoginProps {
  code: string;
}

export interface LoginErrorProps {
  email: string;
  password: string;
  validationMessage: string;
}

export interface AuthUser {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  image: string;
}

export interface authState {
  accessToken: string;
  isAuthorized: boolean;
  refreshToken?: string;
  onboardingComplete?: boolean;
  nextOnboardingStep?: boolean;
  user?: AuthUser | null;
}
