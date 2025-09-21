import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api } from './data';

interface User {
  username: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  error: string | null;
  loading: boolean | null
}

const getLocalStorage = <T>(key: string, fallback: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
};

const initialState: AuthState = {
  user: getLocalStorage<User | null>('user', null),
  token: getLocalStorage<string | null>('token', null),
  error: getLocalStorage<string | null>('error', null),
  loading: getLocalStorage<boolean | null>('loading', false)
};

export const login = createAsyncThunk(
  'auth/login',
  async ({ username, password }: { username: string; password: string }) => {
    try {
      const res = await fetch(`${api}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (res.ok) {
        return { logged: true, user: { username }, token: data.accessToken };
      } else {
        return { logged: false, error: data };
      }
    } catch (error) {
      return { logged: false, error };
    }
  }

);

export const logout = createAsyncThunk('auth/logout', async () => {
  // usually tell backend to invalidate session
  // simulate
  return true;
});



const persistState = (state: AuthState) => {
  localStorage.setItem('user', JSON.stringify(state.user));
  localStorage.setItem('token', JSON.stringify(state.token));
  localStorage.setItem('error', JSON.stringify(state.error));
  localStorage.setItem('loading', JSON.stringify(state.loading));
};

const isTokenExpired = (token: string | null): boolean => {
  if (!token) return true;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const now = Math.floor(Date.now() / 1000);
    return payload.exp < now;
  } catch {
    return true;
  }
};

export const refreshToken = createAsyncThunk(
  'auth/refresh',
  async () => {
    const token = getLocalStorage<string | null>('token', null);

    if (token && !isTokenExpired(token)) {
      return token;
    }

    const res = await fetch(`${api}/auth/refresh`, {
      method: 'POST',
      credentials: 'include', 
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Refresh failed');
    }
    return data.accessToken;
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    // login
    builder.addCase(login.pending, (state) => {
      state.loading = true;
      state.error = null;
      persistState(state);
    });
    builder.addCase(login.fulfilled, (state, action) => {
      state.loading = false;
      state.user = action.payload.user ?? null;
      state.token = action.payload.token;
      persistState(state);
    });
    builder.addCase(login.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message || 'Login failed';
      persistState(state);
    });

    //refresh
    builder.addCase(refreshToken.fulfilled, (state, action) => {
      state.token = action.payload;
      persistState(state);
    });
    builder.addCase(refreshToken.rejected, (state) => {
      state.user = null;
      state.token = null;
      persistState(state);
    });

    // logout
    builder.addCase(logout.fulfilled, (state) => {
      state.user = null;
      state.token = null;
      state.error = null;
      state.loading = false;
      persistState(state);
    });
  },
});

export default authSlice.reducer;
