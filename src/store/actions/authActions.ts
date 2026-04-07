import NetworkManager from '../../services/NetworkManager';
import apiEndPoints from '../../services/apiEndPoints';
import {AppDispatch} from '..';
import {setLoginData, clearAuthData} from '../slices/authSlice';
import {LoginResponse, LoginCredentials} from '../../types/Login';
import {ApiResponse, RefreshTokenResponse} from '../../types/General';

/** Unwrap API response: backend may return { data } or the value directly */
const getData = (res: any) => res?.data ?? res;

/**
 * Auth Actions
 * Using Redux Persist - no need for manual AsyncStorage operations
 * Redux state is automatically persisted and rehydrated
 */

// Login User
export const userLogin =
  (data: LoginCredentials) =>
  async (dispatch: AppDispatch): Promise<ApiResponse<LoginResponse>> => {
    try {
      const response = await NetworkManager.post(apiEndPoints.LOGIN, data);

      if (response.apiSuccess && (response.status === 200 || response.status === 201)) {
        const loginData: LoginResponse = getData(response.responseData);
        if (loginData?.accessToken) {
          NetworkManager.setAuthToken(loginData.accessToken);
          dispatch(setLoginData(loginData));
          return { data: loginData, status: response.status ?? 200 };
        }
      }

      throw new Error(
        (response.responseData as any)?.message || 'Login failed',
      );
    } catch (error: any) {
      console.error('Login error:', error);
      throw new Error(
        error.message || 'Login failed. Please check your credentials.',
      );
    }
  };

// Logout User
export const userLogout = () => async (dispatch: AppDispatch) => {
  try {
    NetworkManager.setAuthToken(null);
    NetworkManager.setRefreshToken(null);

    // Clear Redux state - Redux Persist will automatically clear persisted data
    dispatch(clearAuthData());
  } catch (error: any) {
    console.error('Logout error:', error);
    throw error;
  }
};

// Refresh Token
export const refreshToken =
  (refreshTokenValue: string) => async (dispatch: AppDispatch) => {
    try {
      NetworkManager.setRefreshToken(refreshTokenValue);
      const response = await NetworkManager.post(
        apiEndPoints.REFRESH,
        { refreshToken: refreshTokenValue, expiresInMins: 60 },
        { useRefreshToken: true },
      );
      if (response.apiSuccess && response.status === 200) {
        const data = getData(response.responseData) as RefreshTokenResponse;
        const newToken = data?.accessToken;
        if (newToken) {
          NetworkManager.setAuthToken(newToken);
          dispatch(
            setLoginData({accessToken: newToken} as {accessToken: string}),
          );
          return newToken;
        }
      }

      throw new Error('Token refresh failed');
    } catch (error: any) {
      console.error('Token refresh error:', error);
      throw error;
    }
  };
