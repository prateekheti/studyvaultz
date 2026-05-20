import { requireUser } from "./_lib/auth.js";
import { errorResponse, json } from "./_lib/http.js";
import { listUserFiles } from "./_lib/storage.js";

export default async (req) => {
  if (req.method !== "GET") {
    return errorResponse("Method not allowed", 405);
  }

  try {
    const user = await requireUser();
    const files = await listUserFiles(user.id);
    return json({ files });
  } catch (error) {
    const status = error.message === "Unauthorized" ? 401 : 400;
    return errorResponse(error.message || "Could not load files", status);
  }
};
