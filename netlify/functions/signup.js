import { signup, verifyRequestOrigin } from "@netlify/identity";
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

    await signup(email, password);
    return json({
      message: "Account created. If email confirmation is enabled, check inbox before logging in."
    });
  } catch (error) {
    return errorResponse(error.message || "Signup failed", error.status || 400);
  }
};
