// api/verify.js
export default async function handler(req, res) {
    const { reference } = req.query;
    const secret = process.env.PAYSTACK_SECRET_KEY; // Set this in Vercel Dashboard

    try {
        const response = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
            headers: { Authorization: `Bearer ${secret}` }
        });
        const data = await response.json();

        if (data.data.status === 'success') {
            res.status(200).json({ status: 'success' });
        } else {
            res.status(400).json({ status: 'failed' });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
}