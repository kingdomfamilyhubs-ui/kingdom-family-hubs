
import { adminAuth } from "@/lib/firebase/admin";
import { NextRequest } from "next/server";

export async function verifyUser(request: NextRequest) {
  const authorization =
    request.headers.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    throw new Error("UNAUTHORIZED");
  }

  const token = authorization.slice(7);

  const decoded = await adminAuth.verifyIdToken(token);

  return {
    uid: decoded.uid,
    email: decoded.email,
  };
}
