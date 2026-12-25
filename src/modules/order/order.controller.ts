import type { Request, Response } from "express"
import orderService from "./order.service.ts"

const createOrder = async (req: Request, res: Response) => {
  try {
    const { customerName, contactNumber, deliveryAddress } = req.body

    const result = await orderService.createOrder(
      res.locals.user.id,
      customerName,
      contactNumber,
      deliveryAddress
    )

    res.status(201).send({ success: true, message: "Order created successfully", data: result })
  } catch (error) {
    res.status(400).send({ success: false, message: (error as Error).message })
  }
}

const getMyOrders = async (req: Request, res: Response) => {
  try {
    const orders = await orderService.getMyOrders(res.locals.user.id)

    res.send({
      success: true,
      message: "Orders fetched successfully",
      data: orders,
    })
  } catch (error) {
    res.status(500).send({
      success: false,
      message: (error as Error).message,
    })
  }
}

const cancelOrder = async (req: Request, res: Response) => {
  try {
    const { orderId } = req.params
    const orderIdStr = Array.isArray(orderId) ? orderId[0] : orderId

    const order = await orderService.cancelOrder(
      orderIdStr,
      res.locals.user.id
    )

    res.send({
      success: true,
      message: "Order cancelled successfully",
      data: order,
    })
  } catch (error) {
    const message = (error as Error).message

    const statusCode =
      message === "Order not found" ||
      message === "Invalid order ID" ||
      message === "Only pending orders can be cancelled" ||
      message === "Only unpaid orders can be cancelled"
        ? 400
        : 500

    res.status(statusCode).send({ success: false, message })
  }
}

// Store Manager তার দোকানের order গুলো দেখতে পারবে
const getStoreOrders = async (req: Request, res: Response) => {
  try {
    const storeManagerId = res.locals.user.id

    const result = await orderService.getStoreOrders(storeManagerId)

    res.send({
      success: true,
      message: "Store orders fetched successfully",
      data: result,
    })
  } catch (error) {
    res.status(500).send({
      success: false,
      message: (error as Error).message,
    })
  }
}

// Store Manager order status update করতে পারবে
const updateOrderStatus = async (req: Request, res: Response) => {
  try {
    const { orderId } = req.params
    const orderIdStr = Array.isArray(orderId) ? orderId[0] : orderId
    const { status } = req.body

    if (!status) {
      res.status(400).send({ success: false, message: "Status is required" })
      return
    }

    const order = await orderService.updateOrderStatus(
      orderIdStr,
      res.locals.user.id,
      status
    )

    res.send({
      success: true,
      message: "Order status updated successfully",
      data: order,
    })
  } catch (error) {
    const message = (error as Error).message

    const statusCode =
      message === "Order not found" ||
      message === "Invalid order ID" ||
      message === "You can only update orders from your own store" ||
      message.includes("Cannot change status") ||
      message.includes("Only pending or confirmed orders can be cancelled") ||
      message.includes("Only unpaid orders can be cancelled")
        ? 400
        : 500

    res.status(statusCode).send({ success: false, message })
  }
}

export default { createOrder, getMyOrders, cancelOrder, getStoreOrders, updateOrderStatus }