const { fetchAllVtuExams, sendJson } = require('../_vtu');

module.exports = async (req, res) => {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }
  try {
    const exams = await fetchAllVtuExams();
    return sendJson(res, 200, { ok: true, exams });
  } catch (err) {
    return sendJson(res, 502, { ok: false, error: `Could not reach results.vtu.ac.in: ${err.message}` });
  }
};
