/**
 * Cloudflare Worker: 정적 파일(dist)은 assets가 먼저 내주고, 남은 요청 중 /api/만 여기서 처리한다.
 */
import { handleApi, type Db } from './api';

interface Env {
  DB: Db;
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    if (new URL(req.url).pathname.startsWith('/api/')) {
      try {
        return await handleApi(req, env.DB);
      } catch (e) {
        console.error('[api]', e);
        return new Response(JSON.stringify({ error: 'server' }), { status: 500, headers: { 'content-type': 'application/json' } });
      }
    }
    return new Response('Not found', { status: 404 });
  },
};
