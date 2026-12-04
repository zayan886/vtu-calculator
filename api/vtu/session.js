const crypto = require('crypto');
const { VTU_BASE, vtuRequest, sendJson } = require('../_vtu');

module.exports = async (req, res) => {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  const urlObj = new URL(req.url || '/', 'http://localhost');
  const examPath = urlObj.searchParams.get('path') || '';
  if (!examPath || !/^[a-zA-Z0-9_/-]+\.php$/.test(examPath)) {
    return sendJson(res, 400, { ok: false, error: 'Invalid exam path' });
  }

  const sessionId = crypto.randomBytes(12).toString('hex');
  const examDir = examPath.includes('/') ? examPath.slice(0, examPath.lastIndexOf('/')) : '';

  try {
    const formResp = await vtuRequest(`${VTU_BASE}/${examPath}`);
    const tokenMatch = formResp.text.match(/name=["']Token["']\s+value=["']([^"']+)["']/i);
    const captchaMatch = formResp.text.match(/src=["']([^"']*vtu_captcha\.php[^"']*)["']/i);

    if (!tokenMatch || !captchaMatch) {
      return sendJson(res, 502, { ok: false, error: 'Could not load VTU form token or CAPTCHA from that exam portal.' });
    }

    const captchaSrc = captchaMatch[1].replace(/&amp;/g, '&');
    const captchaUrl = captchaSrc.startsWith('http')
      ? captchaSrc
      : captchaSrc.startsWith('/')
        ? `${VTU_BASE}${captchaSrc}`
        : `${VTU_BASE}/${examDir ? examDir + '/' : ''}${captchaSrc}`;

    const captchaResp = await vtuRequest(captchaUrl, {
      cookies: formResp.cookies,
      headers: { Referer: `${VTU_BASE}/${examPath}` },
    });

    const captchaDataUrl = `data:image/png;base64,${captchaResp.buffer.toString('base64')}`;

    return sendJson(res, 200, {
      ok: true,
      sessionId,
      token: tokenMatch[1],
      cookies: captchaResp.cookies,
      captchaDataUrl,
    });
  } catch (err) {
    return sendJson(res, 502, { ok: false, error: `Failed to initialize VTU session: ${err.message}` });
  }
};
