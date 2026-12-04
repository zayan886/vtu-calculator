const { sendJson } = require('./_vtu');

module.exports = async (req, res) => {
  return sendJson(res, 200, {
    ok: true,
    status: 'healthy',
    uptime: Math.round(process.uptime()),
  });
};
