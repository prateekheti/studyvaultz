import { requireUser } from "./_lib/auth.js";
import { deleteUserFile } from "./_lib/storage.js";
import { errorResponse, json, parseJson } from "./_lib/http.js";

export default async (req) => {
  if (req.method !== "POST") {
    return errorResponse("Method not allowed", 405);
  }

  try {
    const user = await requireUser();
    const { id } = await parseJson(req);

    if (!id) {
      return errorResponse("File id is required.");
    }

    const deleted = await deleteUserFile(user.id, id);
    if (!deleted) {
      return errorResponse("File not found.", 404);
    }

    return json({ message: "File deleted." });
  } catch (error) {
    const status = error.message === "Unauthorized" ? 401 : 400;
    return errorResponse(error.message || "Delete failed", status);
  }
};
