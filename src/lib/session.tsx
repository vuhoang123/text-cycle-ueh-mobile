import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useFocusEffect } from 'expo-router';
import { api, ApiError, restoreToken, setToken } from './api';
import type { User } from './types';

const Session = createContext<{ user: User | null; ready: boolean; error: string; restore: () => Promise<void>; login: (data: { token: string; user: User }) => Promise<void>; logout: () => Promise<void> }>(null!);
export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const restore = useCallback(() => restoreToken().then(async found => {
    const restored = found ? (await api<{ data: User }>('/auth/me')).data : null;
    setUser(restored); setError('');
  }).catch(async (e: unknown) => {
    if (e instanceof ApiError && [401, 403].includes(e.status)) { await setToken(null); setUser(null); setError(''); }
    else { setError((e as Error).message); }
  }).finally(() => setReady(true)), []);
  useEffect(() => { void restore(); }, [restore]);
  return <Session.Provider value={{ user, ready, error, restore,
    login: async data => { await setToken(data.token); setUser(data.user); },
    logout: async () => { try { await api('/auth/logout', 'POST'); } catch (e) { if (!(e instanceof ApiError) || ![401, 403].includes(e.status)) { throw e; } } await setToken(null); setUser(null); },
  }}>{children}</Session.Provider>;
}
export const useSession = () => useContext(Session);

export function useLoad<T>(path: string | null) {
  const { user } = useSession();
  const generation = useRef(0);
  const [data, setData] = useState<{ value: T; owner: number | undefined } | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const reload = useCallback(async () => {
    const current = ++generation.current;
    setData(null);
    if (!path) { setLoading(false); return; }
    setLoading(true); setError('');
    try { const result = await api<T>(path); if (current === generation.current) { setData({ value: result, owner: user?.id }); } }
    catch (e) { if (current === generation.current) { setError((e as Error).message); } }
    finally { if (current === generation.current) { setLoading(false); } }
  }, [path, user]);
  useFocusEffect(useCallback(() => { void reload(); return () => { generation.current++; }; }, [reload]));
  return { data: data?.owner === user?.id ? data?.value || null : null, error, loading, reload };
}
