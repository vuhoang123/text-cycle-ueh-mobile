import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import type { ImagePickerAsset } from 'expo-image-picker';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:8765/api/v1').replace(/\/$/, '');
let token: string | null = null;
export class ApiError extends Error { constructor(message: string, public status: number, public code?: string, public balance?: number) { super(message); } }
export async function setToken(value: string | null): Promise<void> {
  // ponytail: web preview keeps token in memory; native sessions persist in SecureStore.
  if (Platform.OS !== 'web') {
    if (value) { await SecureStore.setItemAsync('stc.token', value); }
    else { await SecureStore.deleteItemAsync('stc.token'); }
  }
  token = value;
}
export async function restoreToken(): Promise<boolean> {
  token = Platform.OS === 'web' ? null : await SecureStore.getItemAsync('stc.token');
  return !!token;
}
export async function api<T>(path: string, method = 'GET', body?: object | FormData): Promise<T> {
  const multipart = body instanceof FormData;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), multipart ? 120000 : 60000);
  try {
    const response = await fetch(API_URL + path, {
      method, signal: controller.signal, credentials: 'omit',
      headers: { Accept: 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(!multipart && body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? (multipart ? body : JSON.stringify(body)) : undefined,
    });
    if (response.status === 204) { return undefined as T; }
    const json = await response.json().catch(() => null);
    if (!response.ok) {
      const messages = json?.errors ? Object.values(json.errors).flat().join('\n') : json?.message;
      throw new ApiError(messages || `Không thể xử lý yêu cầu (${response.status}).`, response.status, typeof json?.error_code === 'string' ? json.error_code : undefined, typeof json?.balance === 'number' ? json.balance : undefined);
    }
    return json as T;
  } catch (error) {
    if (error instanceof ApiError) { throw error; }
    throw new Error(method === 'GET' ? 'Không kết nối được máy chủ. Kiểm tra mạng và thử lại.' : multipart ? 'Chưa nhận được kết quả gửi ảnh. Kiểm tra mục Đóng góp trước khi gửi lại; nếu chưa có hồ sơ, chọn lại ảnh và thử lại.' : 'Chưa xác định kết quả do mất kết nối. Kiểm tra lịch sử trước khi gửi lại; xác nhận nhận sách có thể thử lại an toàn.');
  } finally { clearTimeout(timer); }
}
export async function addPhoto(form: FormData, name: string, asset: ImagePickerAsset): Promise<void> {
  if (asset.fileSize && asset.fileSize > 5 * 1024 * 1024) { throw new Error('Mỗi ảnh tối đa 5 MB.'); }
  if (Platform.OS === 'web') {
    const blob = asset.file || await (await fetch(asset.uri)).blob();
    form.append(name, blob, asset.fileName || `${name}.jpg`);
  } else {
    // ponytail: URI multipart needs EXPO_PUBLIC_USE_RN_FETCH=1 on SDK 58; migrate to File/Blob before enabling expo/fetch.
    form.append(name, { uri: asset.uri, name: asset.fileName || `${name}.jpg`, type: asset.mimeType || 'image/jpeg' } as unknown as Blob);
  }
}
