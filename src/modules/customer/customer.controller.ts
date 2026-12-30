import type { Request, Response } from "express";

import {
  getTotalOrdersByCustomer,
  getPendingOrdersByCustomer,
  getCompletedOrdersByCustomer,
  getCancelledOrdersByCustomer,
  getRecentOrdersByCustomer,
} from "./customer.service.ts";

// Customer Dashboard Statistics
export const getCustomerStatsController = async (
  req: Request,
  res: Response
) => {
  try {
    const customerId = res.locals.user.id as string;

    const totalOrders = await getTotalOrdersByCustomer(customerId);

    const pendingOrders =
      await getPendingOrdersByCustomer(customerId);

    const completedOrders =
      await getCompletedOrdersByCustomer(customerId);

    const cancelledOrders =
      await getCancelledOrdersByCustomer(customerId);

    res.status(200).send({
      success: true,
      message: "Customer statistics fetched successfully",
      data: {
        totalOrders,
        pendingOrders,
        completedOrders,
        cancelledOrders,
      },
    });
  } catch (error) {
    console.error("Customer stats error:", error);

    res.status(500).send({
      success: false,
      message: "Failed to fetch customer statistics",
    });
  }
};

// Customer Recent Orders
export const getCustomerRecentOrdersController = async (
  req: Request,
  res: Response
) => {
  try {
    const customerId = res.locals.user.id as string;

    const orders = await getRecentOrdersByCustomer(customerId);

    res.status(200).send({
      success: true,
      message: "Recent orders fetched successfully",
      data: orders,
    });
  } catch (error) {
    console.error("Customer recent orders error:", error);

    res.status(500).send({
      success: false,
      message: "Failed to fetch recent orders",
    });
  }
};