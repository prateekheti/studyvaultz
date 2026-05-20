import { logout, verifyRequestOrigin } from "@netlify/identity";
import { errorResponse, json } from "./_lib/http.js";

export default async (req) => {
  if (req.method !== "POST") {
    return errorResponse("Method not allowed", 405);
  }

  try {
    verifyRequestOrigin(req);
    await logout();
    return json({ message: "Logged out successfully." });
  } catch (error) {
    return errorResponse(error.message || "Logout failed", error.status || 400);
  }
};
