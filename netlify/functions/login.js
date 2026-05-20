import { login, verifyRequestOrigin } from "@netlify/identity";
import { errorResponse, json, parseJson } from "./_lib/http.js";

export default async (req) => {
  if (req.method !== "POST") {
    return errorResponse("Method not allowed", 405);
  }

  try {
    verifyRequestOrigin(req);
    const { email, password } = await parseJson(req);

    if (!email || !password) {
      return errorResponse("Email and password are required.");
    }

    await login(email, password);
    return json({ message: "Logged in successfully." });
  } catch (error) {
    return errorResponse(error.message || "Login failed", error.status || 400);
  }
};
