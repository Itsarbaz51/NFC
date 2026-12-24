import { connectDB } from "@/lib/db";
import { QRCode, QRActivationHistory, User } from "@/lib/models";
import { requireRole } from "@/lib/auth";

export async function POST(req) {
  const admin = await requireRole("SUPER_ADMIN");
  if (!admin) return Response.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json();
  const qrIds = Array.isArray(body.qrIds) ? [...new Set(body.qrIds)] : body.qrId ? [body.qrId] : [];
  const { employeeId } = body;
  if (!qrIds.length || !employeeId) return Response.json({ error: "qrIds and employeeId are required" }, { status: 400 });
  await connectDB();
  const employee = await User.findOne({ _id: employeeId, role: "EMPLOYEE", active: true });
  if (!employee) return Response.json({ error: "Active employee not found" }, { status: 404 });
  if ((employee.qrUsed || 0) + qrIds.length > (employee.qrLimit || 0)) {
    return Response.json({ error: `Only ${(employee.qrLimit || 0) - (employee.qrUsed || 0)} QR slots available` }, { status: 409 });
  }
  const available = await QRCode.find({ _id: { $in: qrIds }, status: { $in: ["INACTIVE", "AVAILABLE"] } }).select("_id");
  if (available.length !== qrIds.length) return Response.json({ error: "One or more QR codes are not available" }, { status: 409 });
  const assignedAt = new Date();
  await QRCode.updateMany({ _id: { $in: qrIds }, status: { $in: ["INACTIVE", "AVAILABLE"] } }, { $set: { status: "ASSIGNED", assignedTo: employee._id, assignedAt } });
  await User.updateOne({ _id: employee._id }, { $inc: { qrUsed: qrIds.length } });
  await QRActivationHistory.insertMany(qrIds.map((qr) => ({ qr, employee: employee._id, action: "ASSIGNED", details: { by: admin._id } })));
  return Response.json({ count: qrIds.length, employee: { id: employee._id, name: employee.name } });
}
