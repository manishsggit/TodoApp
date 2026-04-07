import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {authState} from '../../types/Auth';
import {LoginResponse} from '../../types/Login';

const initialState: authState = {
  accessToken: '',
  isAuthorized: false,
  user: null,
};

const authSlice = createSlice({
  name: 'authReducer',
  initialState,
  reducers: {
    setLoginData: (
      state,
      action: PayloadAction<LoginResponse | {accessToken: string}>,
    ) => {
      state.accessToken = action.payload.accessToken;
      state.isAuthorized = true;
      // Store full user data if it's a complete LoginResponse
      if ('id' in action.payload) {
        state.user = {
          id: action.payload.id,
          email: action.payload.email,
          firstName: action.payload.firstName,
          lastName: action.payload.lastName || '',
          gender: action.payload.gender || '',
          image: action.payload.image || '',
        };
      }
      
      // Store refresh token if available (Redux Persist will handle persistence)
      if ('refreshToken' in action.payload && action.payload.refreshToken) {
        state.refreshToken = action.payload.refreshToken;
      }
    },
    clearAuthData: () => {
      // Reset to initial state
      return initialState;
    },
  },
});

export const {setLoginData, clearAuthData} = authSlice.actions;

export default authSlice.reducer;
