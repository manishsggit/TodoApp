/**
 * NetworkManager - Wrapper for API calls with auth token and timeout.
 *
 * Auth token flow:
 * - Token is stored in memory (authToken). When building headers we use: authToken ?? tokenGetter?.().
 * - tokenGetter: optional callback (e.g. from Redux) so we auto-send the token even if a request
 *   runs before setAuthToken has been called (e.g. rehydration race with first fetch).
 * - Set after login/refresh in auth actions; set on app load from Redux (App.tsx).
 * - Cleared on logout.
 *
 * Headers:
 * - Every request (except refresh/logout) sends: x-auth-token (from memory or getter).
 * - For refresh and logout, use { useRefreshToken: true }: x-refresh-token only.
 */
import { Platform } from 'react-native';
import ENV from '../config';

const NETWORK_TIMEOUT = ENV.API_TIMEOUT || 50 * 1000;

export function jsonToQueryString(json: Record<string, string | number | boolean | undefined>): string {
  const encodedParamsString = Object.keys(json)
    .filter(key => json[key] !== undefined && json[key] !== null)
    .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(String(json[key]))}`)
    .join('&');
  return encodedParamsString ? `?${encodedParamsString}` : '';
}

export interface NetworkManagerResponse {
  responseData: any;
  apiSuccess: boolean;
  status?: number;
}

export interface RequestOptions {
  useRefreshToken?: boolean;
}

class NetworkManager {
  private baseUrl: string;
  private timeout: number;
  /** In-memory auth token. Set after login/refresh and on app rehydration; cleared on logout. */
  authToken: string | null = null;
  /** In-memory refresh token. Used only for refresh (and logout) endpoint. */
  refreshToken: string | null = null;
  /** Optional getter so token can be read at request time (e.g. from Redux) when memory is empty. */
  private tokenGetter: (() => string | null) | null = null;

  constructor() {
    this.baseUrl = ENV.API_URL || '';
    this.timeout = NETWORK_TIMEOUT;
  }

  setAuthToken(newToken: string | null) {
    this.authToken = newToken;
  }

  setRefreshToken(newToken: string | null) {
    this.refreshToken = newToken;
  }

  /** Register a getter to supply the token when in-memory token is null (e.g. cold start / rehydration race). */
  setTokenGetter(getter: (() => string | null) | null) {
    this.tokenGetter = getter;
  }

  setBaseUrl(url: string) {
    this.baseUrl = url;
  }

  private getFullUrl(endpoint: string, queryParams?: Record<string, string | number | boolean | undefined>): string {
    const path = endpoint.startsWith('http') ? endpoint : `${this.baseUrl.replace(/\/$/, '')}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
    if (queryParams && Object.keys(queryParams).length > 0) {
      const separator = path.includes('?') ? '&' : '?';
      return `${path}${separator}${jsonToQueryString(queryParams).replace(/^\?/, '')}`;
    }
    return path;
  }

  /** Resolve token: in-memory first, then getter (e.g. Redux). */
  private getToken(): string | null {
    if (this.authToken) return this.authToken;
    const fromGetter = this.tokenGetter?.() ?? null;
    if (fromGetter) this.authToken = fromGetter; // fill memory for next request
    return fromGetter;
  }

  /**
   * Build request headers.
   * - Default: x-auth-token from getToken() (memory or getter) on every request.
   * - When useRefreshToken: true (refresh/logout), send x-refresh-token only; do not send x-auth-token.
   */
  private getHeaders(
    method: string,
    options?: { body?: string; useRefreshToken?: boolean },
  ): RequestInit {
    const headers: Record<string, string> = {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      platform: Platform.OS,
    };
    if (options?.useRefreshToken && this.refreshToken) {
      headers['x-refresh-token'] = this.refreshToken;
      // Do not send x-auth-token for refresh/logout
    } else {
      const token = this.getToken();
      if (token) {
        headers['x-auth-token'] = token;
        headers['Authorization'] = `Bearer ${token}`;
      }
    }
    const init: RequestInit = {
      method,
      headers,
    };
    if (options?.body !== undefined) {
      init.body = options.body;
    }
    return init;
  }

  private async request(
    endpoint: string,
    type: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    options?: { body?: any; queryParams?: Record<string, string | number | boolean | undefined>; useRefreshToken?: boolean },
  ): Promise<NetworkManagerResponse> {
    const url = this.getFullUrl(endpoint, options?.queryParams);
    const body =
      options?.body !== undefined
        ? typeof options.body === 'string'
          ? options.body
          : JSON.stringify(options.body)
        : undefined;

    const init = this.getHeaders(type, {
      body,
      useRefreshToken: options?.useRefreshToken,
    });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const res = await fetch(url, {
        ...init,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      let responseData: any;
      const text = await res.text();
      if (text) {
        try {
          responseData = JSON.parse(text);
        } catch {
          responseData = { message: text };
        }
      } else {
        responseData = { message: 'Empty response' };
      }

      if (res.status !== 200 && res.status !== 201) {
        if (ENV.ENABLE_LOGGING) {
          console.warn('[NetworkManager] API error', res.status, url, responseData);
        }
        return {
          responseData: responseData?.data ?? responseData,
          apiSuccess: false,
          status: res.status,
        };
      }

      if (ENV.ENABLE_LOGGING) {
        console.log('[NetworkManager] success', url, res.status);
      }
      return {
        responseData,
        apiSuccess: true,
        status: res.status,
      };
    } catch (error: any) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
        return {
          responseData: { message: 'Request timeout' },
          apiSuccess: false,
          status: 408,
        };
      }
      if (ENV.ENABLE_LOGGING) {
        console.warn('[NetworkManager] request failed', url, error?.message);
      }
      return {
        responseData: { message: error?.message || 'Network request failed' },
        apiSuccess: false,
      };
    }
  }

  get(endpoint: string, params?: Record<string, string | number | boolean | undefined>): Promise<NetworkManagerResponse> {
    return this.request(endpoint, 'GET', { queryParams: params });
  }

  post(
    endpoint: string,
    params?: any,
    options?: RequestOptions,
  ): Promise<NetworkManagerResponse> {
    return this.request(endpoint, 'POST', {
      body: params,
      useRefreshToken: options?.useRefreshToken,
    });
  }

  put(endpoint: string, params?: any): Promise<NetworkManagerResponse> {
    return this.request(endpoint, 'PUT', { body: params });
  }

  patch(endpoint: string, params?: any): Promise<NetworkManagerResponse> {
    return this.request(endpoint, 'PATCH', { body: params });
  }

  delete(endpoint: string, params?: Record<string, string | number | boolean | undefined>): Promise<NetworkManagerResponse> {
    return this.request(endpoint, 'DELETE', { queryParams: params });
  }
}

export default new NetworkManager();
