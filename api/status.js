const { COOKIE_NAME, parseCookies, verifyUnlockToken } = require('./_auth');

module.exports = async (req, res) => {
  const cookieSecret = process.env.UNLOCK_COOKIE_SECRET;

  if (!cookieSecret) {
    res.status(500).json({ error: 'Missing UNLOCK_COOKIE_SECRET environment variable.', unlocked: false });
    return;
  }

  const cookies = parseCookies(req.headers.cookie || '');
  const token = cookies[COOKIE_NAME];
  const unlocked = verifyUnlockToken(token, cookieSecret);

  res.status(200).json({ unlocked });
};
