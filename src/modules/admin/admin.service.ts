import { getAllManagersFromDB } from "./admin.model.ts";
import {updateManagerStatusInDB, revokeManagerSessionsFromDB} from "./admin.model.ts";

export const getAllManagers = async () => {
  const managers = await getAllManagersFromDB();

  return managers.map((manager) => ({
    ...manager,
    status: manager.status ?? "active",
  }));
};



export const updateManagerStatus = async (id: string, status: string) => {
  const result = await updateManagerStatusInDB(id, status);

  if (result.matchedCount === 0) {
    return null;
  }

  if (status === "inactive") {
    await revokeManagerSessionsFromDB(id);
  }

  return result;
};

