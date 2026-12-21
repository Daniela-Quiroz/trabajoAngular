import { environment } from '../../../environments/environments';

const API_ORIGIN = environment.apiUrl.replace(/\/api\/?$/, '');

export function mediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return path.startsWith('/media/productos/')
    ? new URL(path, `${API_ORIGIN}/`).toString()
    : null;
}
