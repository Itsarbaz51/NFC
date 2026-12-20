import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { connectDB } from "./db";
import { User } from "./models";
const secret = new TextEncoder().encode(process.env.AUTH_SECRET || "change-this-tably-secret-in-production");
export async function signIn(user) { const token = await new SignJWT({ sub: String(user._id), role: user.role, name: user.name }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("7d").sign(secret); (await cookies()).set("tably_session", token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 604800, path: "/" }); }
export async function currentUser() { try { const token = (await cookies()).get("tably_session")?.value; if (!token) return null; const { payload } = await jwtVerify(token, secret); await connectDB(); return await User.findById(payload.sub).select("-passwordHash"); } catch { return null; } }
export async function requireRole(...roles) { const user = await currentUser(); if (!user || !user.active || !roles.includes(user.role)) return null; return user; }
