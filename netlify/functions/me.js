import { getUser } from "@netlify/identity";
import { json } from "./_lib/http.js";

export default async () => {
  const user = await getUser();
  if (!user) {
    return json({ error: "Unauthorized" }, { status: 401 });
  }

  return json({
    user: {
      id: user.id,
      email: user.email,
      roles: user.roles || []
    }
  });
};
