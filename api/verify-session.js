const Stripe = require('stripe');
const { createUnlockToken, setUnlockCookie } = require('./_auth');

module.exports = async (req, res) => {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const stripeKey = process.env.STRIPE_SECRET_KEY;
  const cookieSecret = process.env.UNLOCK_COOKIE_SECRET;
  const sessionId = req.query.session_id;

  if (!stripeKey || !cookieSecret) {
    res.status(500).json({ error: 'Missing STRIPE_SECRET_KEY or UNLOCK_COOKIE_SECRET environment variable.' });
    return;
  }

  if (!sessionId) {
    res.status(400).json({ error: 'Missing session_id.' });
    return;
  }

  try {
    const stripe = new Stripe(stripeKey);
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== 'paid') {
      res.status(403).json({ error: 'Payment not completed.', unlocked: false });
      return;
    }

    const token = createUnlockToken(cookieSecret);
    setUnlockCookie(res, token);
    res.status(200).json({ unlocked: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to verify checkout session.', unlocked: false });
  }
};
