import paymentService from "./payment.service.js";
const createCheckoutSession = async (req, res) => {
    try {
        const data = await paymentService.createCheckoutSession(req.body.orderId, res.locals.user.id);
        res.send({ success: true, message: "Checkout session created successfully", data });
    }
    catch (error) {
        res.status(400).send({ success: false, message: error.message });
    }
};
const verifyCheckoutSession = async (req, res) => {
    try {
        const data = await paymentService.verifyCheckoutSession(req.body.sessionId, res.locals.user.id);
        res.send({ success: data.success, message: data.message, data });
    }
    catch (error) {
        res.status(400).send({ success: false, message: error.message });
    }
};
export default { createCheckoutSession, verifyCheckoutSession };
