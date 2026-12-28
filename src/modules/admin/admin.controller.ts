
import type { Request, Response } from "express";
import { getAllManagers } from "./admin.service.ts";
import { updateManagerStatus } from "./admin.service.ts";


export const getAllManagersController = async (req: Request, res: Response) => {
  try {
    const managers = await getAllManagers();

    res.status(200).send({
      success: true,
      message: "Managers fetched successfully",
      data: managers,
    });
  } catch (error) {
    res.status(500).send({
      success: false,
      message: "Failed to fetch managers",
    });
  }
};



export const updateManagerStatusController = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { status } = req.body;

    if (status !== "active" && status !== "inactive") {
      res.status(400).send({
        success: false,
        message: "Invalid status",
      });
      return;
    }

    const result = await updateManagerStatus(id, status);

    if (!result || result.matchedCount === 0) {
      res.status(404).send({
        success: false,
        message: "Manager not found",
      });
      return;
    }

    res.status(200).send({
      success: true,
      message: "Manager status updated successfully",
    });
  } catch (error) {
    res.status(500).send({
      success: false,
      message: "Failed to update manager status",
    });
  }
};
