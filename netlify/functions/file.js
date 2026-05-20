import { requireUser } from "./_lib/auth.js";
import { errorResponse } from "./_lib/http.js";
import { getUserFileContent } from "./_lib/storage.js";

export default async (req) => {
  if (req.method !== "GET") {
    return errorResponse("Method not allowed", 405);
  }

  try {
    const user = await requireUser();
    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    const mode = url.searchParams.get("mode") || "download";

    if (!id) {
      return errorResponse("File id is required.");
    }

    const result = await getUserFileContent(user.id, id);
    if (!result) {
      return errorResponse("File not found.", 404);
    }

    const { record, blob } = result;
    const disposition = mode === "preview" ? "inline" : "attachment";

    return new Response(blob, {
      status: 200,
      headers: {
        "Content-Type": record.mimeType || "application/octet-stream",
        "Content-Disposition": `${disposition}; filename*=UTF-8''${encodeURIComponent(record.originalName)}`
      }
    });
  } catch (error) {
    const status = error.message === "Unauthorized" ? 401 : 400;
    return errorResponse(error.message || "Could not open file", status);
  }
};
