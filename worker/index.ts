interface Env {
  ASSETS: {
    fetch: (request: Request) => Promise<Response>;
  };
}

const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store, no-cache, must-revalidate',
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (pathname === '/api/time') {
      if (request.method !== 'GET') {
        return new Response('Method Not Allowed', { status: 405, headers: { allow: 'GET' } });
      }

      // 边缘节点时钟由 NTP 同步，这里只负责把"服务器此刻"交给客户端，
      // 往返延迟由浏览器用半 RTT 补偿。
      const body = JSON.stringify({ timestamp: Date.now() });
      return new Response(body, {
        headers: {
          ...JSON_HEADERS,
          'x-time-source': 'cloudflare-edge',
        },
      });
    }

    return env.ASSETS.fetch(request);
  },
};
