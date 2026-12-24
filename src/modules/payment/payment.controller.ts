
import type { Request, Response } from "express"
import paymentService from "./payment.service.ts"

const createCheckoutSession = async (
  req: Request,
  res: Response
) => {
  try {
    // Frontend থেকে Order ID নিচ্ছি
    const { orderId } = req.body

    // Login করা Customer-এর ID নিচ্ছি
    const userId = res.locals.user.id

    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: "Order ID is required",
      })
    }

    // Service-এর মাধ্যমে Stripe Checkout তৈরি করছি
    const result = await paymentService.createCheckoutSession(
      orderId,
      userId
    )

    return res.status(200).json({
      success: true,
      message: "Checkout session created successfully",
      data: result,
    })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Something went wrong"

    return res.status(400).json({
      success: false,
      message,
    })
  }
}




const verifyCheckoutSession = async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.body
    const userId = res.locals.user.id

    if (!sessionId) {
      return res.status(400).json({
        success: false,
        message: "Session ID is required",
      })
    }

    const result = await paymentService.verifyCheckoutSession(
      sessionId,
      userId
    )

    return res.status(200).json({
      success: result.success,
      message: result.message,
      data: result,
    })
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Something went wrong"

    return res.status(400).json({
      success: false,
      message,
    })
  }
}


export default {
  createCheckoutSession,
  verifyCheckoutSession,
}
