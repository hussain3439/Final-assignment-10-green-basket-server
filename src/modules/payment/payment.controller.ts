import type { Request, Response } from "express"
import paymentService from "./payment.service.ts"

const createCheckoutSession = async (req: Request, res: Response) => {
  try {
    const data = await paymentService.createCheckoutSession(
      req.body.orderId,
      res.locals.user.id
    )
    res.send({ success: true, message: "Checkout session created successfully", data })
  } catch (error) {
    res.status(400).send({ success: false, message: (error as Error).message })
  }
}

const verifyCheckoutSession = async (req: Request, res: Response) => {
  try {
    const data = await paymentService.verifyCheckoutSession(
      req.body.sessionId,
      res.locals.user.id
    )
    res.send({ success: data.success, message: data.message, data })
  } catch (error) {
    res.status(400).send({ success: false, message: (error as Error).message })
  }
}

export default { createCheckoutSession, verifyCheckoutSession }