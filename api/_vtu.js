const fs = require('fs');
const path = require('path');
const tls = require('tls');
const https = require('https');

const VTU_BASE = 'https://results.vtu.ac.in';
const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const caPem = fs.readFileSync(path.join(__dirname, 'rapidssl-ca.pem'), 'utf8');
const vtuAgent = new https.Agent({
  ca: [...tls.rootCertificates, caPem],
  keepAlive: false,
});

function mergeCookies(existingCookieStr, setCookieHeaders) {
  const jar = new Map();
  if (existingCookieStr) {
    existingCookieStr.split(';').forEach((pair) => {
      const idx = pair.indexOf('=');
      if (idx > 0) {
        jar.set(pair.slice(0, idx).trim(), pair.slice(idx + 1).trim());
      }
    });
  }
  if (Array.isArray(setCookieHeaders)) {
    setCookieHeaders.forEach((header) => {
      const firstPart = header.split(';')[0];
      const idx = firstPart.indexOf('=');
      if (idx > 0) {
        jar.set(firstPart.slice(0, idx).trim(), firstPart.slice(idx + 1).trim());
      }
    });
  }
  return Array.from(jar.entries())
    .map(([k, v]) => `${k}=${v}`)
    .join('; ');
}

function vtuRequest(urlStr, options = {}, redirectCount = 0) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(urlStr);
    const method = options.method || 'GET';
    const headers = {
      'User-Agent': BROWSER_UA,
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/png,*/*;q=0.8',
      ...(options.headers || {}),
    };
    if (options.cookies) {
      headers.Cookie = options.cookies;
    }
    if (options.body) {
      headers['Content-Length'] = Buffer.byteLength(options.body);
    }

    const req = https.request(
      {
        hostname: urlObj.hostname,
        port: 443,
        path: `${urlObj.pathname}${urlObj.search}`,
        method,
        headers,
        agent: vtuAgent,
        timeout: 20000,
      },
      (res) => {
        const nextCookies = mergeCookies(options.cookies || '', res.headers['set-cookie']);

        if (
          res.statusCode >= 300 &&
          res.statusCode < 400 &&
          res.headers.location &&
          redirectCount < 5
        ) {
          res.resume();
          const nextUrl = new URL(res.headers.location, urlStr).toString();
          return resolve(
            vtuRequest(
              nextUrl,
              { method: 'GET', cookies: nextCookies, headers: options.headers },
              redirectCount + 1
            )
          );
        }

        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          const buffer = Buffer.concat(chunks);
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            cookies: nextCookies,
            buffer,
            text: buffer.toString('utf8'),
          });
        });
      }
    );

    req.on('timeout', () => {
      req.destroy(new Error('Request to results.vtu.ac.in timed out'));
    });
    req.on('error', reject);

    if (options.body) {
      req.write(options.body);
    }
    req.end();
  });
}

function cleanHtmlTitle(raw) {
  return raw
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function parsePanelsFromHtml(html) {
  const panels = [];
  const blockRegex = /onclick\s*=\s*"window\.open\(\s*'([^']+)'[^"]*"[^>]*>([\s\S]*?)<\/div>/gi;
  let match;

  while ((match = blockRegex.exec(html)) !== null) {
    const rawPath = match[1].trim();
    const title = cleanHtmlTitle(match[2]);
    if (rawPath) {
      panels.push({ path: rawPath, title: title || rawPath });
    }
  }
  return panels;
}

function normalizePortalPath(rawPath) {
  const cleaned = (rawPath || '').trim().replace(/^\/+|\/+$/g, '');
  if (!cleaned) return '';
  if (/\.php$/i.test(cleaned)) return cleaned;
  return `${cleaned}/index.php`;
}

async function fetchAllVtuExams() {
  const { text: landingHtml } = await vtuRequest(`${VTU_BASE}/`);
  const topPanels = parsePanelsFromHtml(landingHtml);

  const exams = [];
  const seenPaths = new Set();
  const subIndexPages = [];

  for (const item of topPanels) {
    if (/PHD|SkillLabFees|indexCDOE/i.test(item.path)) continue;

    if (/^index[a-z0-9_]+\.php$/i.test(item.path)) {
      subIndexPages.push(item);
    } else {
      const normalized = normalizePortalPath(item.path);
      if (normalized && !seenPaths.has(normalized)) {
        seenPaths.add(normalized);
        exams.push({
          path: normalized,
          title: item.title,
          isCbcs: /cbcs/i.test(normalized),
          order: exams.length,
        });
      }
    }
  }

  const hubResults = await Promise.allSettled(
    subIndexPages.slice(0, 16).map(async (hub, hubIdx) => {
      const { text: hubHtml } = await vtuRequest(`${VTU_BASE}/${hub.path}`);
      const subPanels = parsePanelsFromHtml(hubHtml);
      return { hub, hubIdx, subPanels };
    })
  );

  for (const res of hubResults) {
    if (res.status !== 'fulfilled') continue;
    const { hub, hubIdx, subPanels } = res.value;

    const hubByPath = new Map();
    for (const sp of subPanels) {
      if (/PHD|SkillLabFees/i.test(sp.path) || /^index[a-z0-9_]+\.php$/i.test(sp.path)) continue;
      const normalized = normalizePortalPath(sp.path);
      if (!normalized) continue;

      if (!hubByPath.has(normalized)) {
        const isRv = /rv|revaluation/i.test(normalized) || /revaluation/i.test(sp.title);
        hubByPath.set(normalized, { path: normalized, isRv });
      }
    }

    for (const entry of hubByPath.values()) {
      if (seenPaths.has(entry.path)) continue;
      seenPaths.add(entry.path);
      const tag = entry.isRv ? 'Revaluation (RV)' : 'Regular / CBCS';
      exams.push({
        path: entry.path,
        title: `${hub.title} — ${tag} (${entry.path.split('/')[0]})`,
        isCbcs: /cbcs/i.test(entry.path),
        order: hubIdx,
      });
    }
  }

  exams.sort((a, b) => {
    if (a.isCbcs !== b.isCbcs) return Number(b.isCbcs) - Number(a.isCbcs);
    return a.order - b.order;
  });

  return exams.map(({ path: p, title }) => ({ path: p, title }));
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return Promise.resolve(req.body);
  }
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 1024 * 1024) req.destroy();
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

module.exports = {
  VTU_BASE,
  vtuRequest,
  fetchAllVtuExams,
  sendJson,
  readJsonBody,
};
