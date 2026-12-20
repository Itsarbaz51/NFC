import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models";
import { signIn } from "@/lib/auth";

const STAFF_ROLES = ["SUPER_ADMIN", "EMPLOYEE"];
const INVALID_CREDENTIALS = "Invalid email or password";

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    return Response.json({ error: "Email and password are required" }, { status: 400 });
  }

  try {
    await connectDB();
    const user = await User.findOne({ email });
    console.log(user);
    
    const validPassword = await bcrypt.compare(
      password,
      user?.passwordHash,
    );

    if (!user || !user.active || !validPassword || !STAFF_ROLES.includes(user.role)) {
      return Response.json({ error: INVALID_CREDENTIALS }, { status: 401 });
    }

    await signIn(user);

    return Response.json({
      user: { id: String(user._id), name: user.name, email: user.email, role: user.role },
      redirectTo: user.role === "SUPER_ADMIN" ? "/admin" : "/employee",
    });
  } catch (error) {
    console.error("Login failed:", error);
    return Response.json({ error: "Unable to login right now" }, { status: 500 });
  }
}
