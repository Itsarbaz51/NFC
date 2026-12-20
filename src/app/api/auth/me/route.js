import { currentUser } from "@/lib/auth";

export async function GET() {
  const user = await currentUser();
  if (!user) return Response.json({ user: null }, { status: 401 });
  return Response.json({ user: { id: String(user._id), name: user.name, email: user.email, role: user.role } });
}
