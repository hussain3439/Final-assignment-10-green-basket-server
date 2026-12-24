
import type { Request, Response } from "express"
import orderService from "./order.service.ts"

const createOrder = async (req: Request, res: Response) => {
  try {
    // Step 1: Frontend থেকে delivery information নিচ্ছি
    const { customerName, contactNumber, deliveryAddress } = req.body

    // Step 2: Logged-in customer-এর ID নিচ্ছি
    const userId = res.locals.user.id

    // Step 3: Order তৈরি করার জন্য service call করছি
    const result = await orderService.createOrder(
      userId,
      customerName,
      contactNumber,
      deliveryAddress
    )

    // Step 4: সফল হলে order-এর information ফেরত দিচ্ছি
    res.status(201).send({
      success: true,
      message: "Order created successfully",
      data: result,
    })

  } catch (error) {

    // Step 5: কোনো error হলে error message পাঠাচ্ছি
    const message =
      error instanceof Error
        ? error.message
        : "Something went wrong"

    const statusCode =
      message === "Your cart is empty" ? 400 :
      message === "Product not found" ? 404 :
      message === "Not enough stock available" ? 400 : 500

    res.status(statusCode).send({
      success: false,
      message,
    })
  }
}

export default {
  createOrder,
}
