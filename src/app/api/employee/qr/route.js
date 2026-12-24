import { connectDB } from "@/lib/db";
import { QRCode, Restaurant } from "@/lib/models";
import { requireRole } from "@/lib/auth";

export async function GET() {
  const employee = await requireRole("EMPLOYEE");
  if (!employee) return Response.json({ error: "Forbidden" }, { status: 403 });
  await connectDB();
  const ownedRestaurants = await Restaurant.find({ owner: employee._id }).select("_id").lean();
  const codes = await QRCode.find({ $or: [{ assignedTo: employee._id }, { restaurant: { $in: ownedRestaurants.map((r) => r._id) } }] }).populate("restaurant", "businessName contactPerson phone loginEmail salePrice paymentNotes directLink socialLinks").sort({ assignedAt: -1 }).lean();
  return Response.json({ codes, employee: { qrUsed: employee.qrUsed || 0, qrLimit: employee.qrLimit || 0 } });
}
