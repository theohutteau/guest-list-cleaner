const Stripe = require('stripe');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const stripeKey = process.env.STRIPE_SECRET_KEY;
  const baseUrl = process.env.PUBLIC_BASE_URL;
  const priceCents = Number(process.env.PRICE_CENTS || '1900');
  const currency = (process.env.PRICE_CURRENCY || 'eur').toLowerCase();
  const productName = process.env.PRODUCT_NAME || 'Guest List Cleaner';

  if (!stripeKey || !baseUrl) {
    res.status(500).json({ error: 'Missing STRIPE_SECRET_KEY or PUBLIC_BASE_URL environment variable.' });
    return;
  }

  try {
    const stripe = new Stripe(stripeKey);
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      success_url: `${baseUrl}/?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/`,
      line_items: [
        {
          price_data: {
            currency,
            product_data: {
              name: productName,
              description: 'Turns messy guest notes into structured JSON and CSV exports.',
            },
            unit_amount: priceCents,
          },
          quantity: 1,
        },
      ],
      allow_promotion_codes: true,
    });

    res.status(200).json({ url: session.url });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to create checkout session.' });
  }
};
