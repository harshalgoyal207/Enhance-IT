const Razorpay = require('razorpay');
const crypto = require('crypto');
const Payment = require('../models/Payment');
const User = require('../models/User');

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'test_id',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'test_secret',
});

const PLANS = {
    starter: { amount: 4900, credits: 20 }, // amount in paise
    pro: { amount: 9900, credits: 50 },
    ultra: { amount: 19900, credits: 120 },
};

exports.createOrder = async (req, res) => {
    try {
        const { planId } = req.body;

        if (!PLANS[planId]) {
            return res.status(400).json({ success: false, error: 'Invalid plan selected' });
        }

        const options = {
            amount: PLANS[planId].amount,
            currency: "INR",
            receipt: `receipt_${Date.now()}_${req.user.id}`
        };

        const order = await razorpay.orders.create(options);

        res.status(200).json({
            success: true,
            data: order
        });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

exports.verifyPayment = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, planId } = req.body;

        const sign = razorpay_order_id + "|" + razorpay_payment_id;
        const expectedSign = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || 'test_secret')
            .update(sign.toString())
            .digest("hex");

        if (razorpay_signature === expectedSign) {
            // Payment is successful
            const creditsToAdd = PLANS[planId].credits;

            const payment = await Payment.create({
                userId: req.user.id,
                amount: PLANS[planId].amount / 100, // convert back to rupees
                creditsAdded: creditsToAdd,
                razorpayPaymentId: razorpay_payment_id
            });

            const user = await User.findById(req.user.id);
            user.credits += creditsToAdd;
            await user.save();

            res.status(200).json({
                success: true,
                message: "Payment verified successfully",
                credits: user.credits
            });
        } else {
            res.status(400).json({ success: false, error: 'Invalid signature sent!' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};
