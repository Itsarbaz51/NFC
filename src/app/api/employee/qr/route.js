import { connectDB } from "@/lib/db";
import { QRCode } from "@/lib/models";
import { requireRole } from "@/lib/auth";

export async function GET() {
  const employee = await requireRole("EMPLOYEE");
  if (!employee) return Response.json({ error: "Forbidden" }, { status: 403 });
  await connectDB();
  const codes = await QRCode.find({ assignedTo: employee._id }).populate("restaurant", "businessName salePrice paymentNotes directLink socialLinks").sort({ assignedAt: -1 }).lean();
  return Response.json({ codes, employee: { qrUsed: employee.qrUsed || 0, qrLimit: employee.qrLimit || 0 } });
}
