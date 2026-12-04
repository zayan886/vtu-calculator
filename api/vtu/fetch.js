const { VTU_BASE, vtuRequest, sendJson, readJsonBody } = require('../_vtu');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, 400, { ok: false, error: err.message });
  }

  const { usn, captcha, token, path: examPath, cookies } = body;
  if (!examPath || !/^[a-zA-Z0-9_/-]+\.php$/.test(examPath)) {
    return sendJson(res, 400, { ok: false, error: 'Invalid exam path.' });
  }

  const cleanUsn = (usn || '').trim().toUpperCase();
  const cleanCaptcha = (captcha || '').trim();
  if (!cleanUsn || !cleanCaptcha || !token || !cookies) {
    return sendJson(res, 400, { ok: false, error: 'USN, CAPTCHA, and active session are required.' });
  }

  const examDir = examPath.includes('/') ? examPath.slice(0, examPath.lastIndexOf('/')) : '';
  const jsToken = Buffer.from(`student_access_${new Date().getFullYear()}`).toString('base64');
  const resultUrl = `${VTU_BASE}/${examDir ? examDir + '/' : ''}resultpage.php`;
  const refererUrl = `${VTU_BASE}/${examPath}`;

  const formBody = new URLSearchParams({
    Token: token,
    js_token: jsToken,
    lns: cleanUsn,
    captchacode: cleanCaptcha,
  }).toString();

  try {
    const resultResp = await vtuRequest(resultUrl, {
      method: 'POST',
      cookies,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Referer: refererUrl,
        Origin: VTU_BASE,
      },
      body: formBody,
    });

    const resultHtml = resultResp.text;
    const alertMatch = resultHtml.match(/alert\s*\(\s*['"]([^'"]+)['"]\s*\)/i);
    if (alertMatch && !/Subject\s*Code/i.test(resultHtml)) {
      return sendJson(res, 200, { ok: false, error: alertMatch[1] });
    }
    if (/Direct access not permitted/i.test(resultHtml)) {
      return sendJson(res, 200, {
        ok: false,
        error: 'VTU rejected the request (Direct access not permitted). Try Refresh CAPTCHA.',
      });
    }

    return sendJson(res, 200, { ok: true, html: resultHtml });
  } catch (err) {
    return sendJson(res, 502, { ok: false, error: `Failed to fetch result: ${err.message}` });
  }
};
