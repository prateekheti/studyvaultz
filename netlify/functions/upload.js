import { requireUser } from "./_lib/auth.js";
import { errorResponse, json } from "./_lib/http.js";
import { createUserFile } from "./_lib/storage.js";

export default async (req) => {
  if (req.method !== "POST") {
    return errorResponse("Method not allowed", 405);
  }

  try {
    const user = await requireUser();
    const formData = await req.formData();
    const record = await createUserFile(user.id, formData);

    return json({
      message: "File uploaded successfully.",
      file: record
    });
  } catch (error) {
    const status = error.message === "Unauthorized" ? 401 : 400;
    return errorResponse(error.message || "Upload failed", status);
  }
};
