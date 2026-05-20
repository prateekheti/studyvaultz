import { json } from "./_lib/http.js";

export default async (req) => {
  const { user } = await req.json();

  return json({
    app_metadata: {
      ...user.app_metadata,
      roles: ["member"]
    }
  });
};
