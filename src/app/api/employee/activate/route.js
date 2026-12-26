import { connectDB } from "@/lib/db";
import { QRCode, QRActivationHistory, Restaurant } from "@/lib/models";
import { requireRole } from "@/lib/auth";

export async function POST(req) {
  const employee = await requireRole("EMPLOYEE");
  if (!employee) return Response.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json();
  const qrIds = Array.isArray(body.qrIds) ? [...new Set(body.qrIds)] : body.qrId ? [body.qrId] : [];
  if (!qrIds.length || !body.businessName || !body.contactPerson || !body.loginEmail) return Response.json({ error: "QR codes, business name, contact person and login email are required" }, { status: 400 });
  await connectDB();
  const qrCodes = await QRCode.find({ _id: { $in: qrIds }, assignedTo: employee._id, status: "ASSIGNED" });
  if (qrCodes.length !== qrIds.length) return Response.json({ error: "One or more QR codes are not assigned to you" }, { status: 409 });
  const restaurant = await Restaurant.create({ owner: employee._id, businessName: body.businessName, category: body.category || "business", location: body.location || "", contactPerson: body.contactPerson, phone: body.phone, loginEmail: body.loginEmail, socialLinks: Array.isArray(body.socialLinks) ? body.socialLinks.filter((x) => x.title && x.value) : [], media: body.media || [], directLink: Boolean(body.directLink), salePrice: body.salePrice ? Number(body.salePrice) : undefined, paymentNotes: body.paymentNotes }); await Restaurant.collection.updateOne({ _id: restaurant._id }, { $set: { directLink: Boolean(body.directLink), salePrice: body.salePrice ? Number(body.salePrice) : null, paymentNotes: body.paymentNotes || "" } });
  await QRCode.updateMany({ _id: { $in: qrIds }, assignedTo: employee._id, status: "ASSIGNED" }, { $set: { status: "ACTIVE", restaurant: restaurant._id, activatedAt: new Date() } });
  await QRActivationHistory.insertMany(qrIds.map((qr) => ({ qr, employee: employee._id, action: "ACTIVATED", details: { restaurant: restaurant._id, salePrice: body.salePrice, paymentNotes: body.paymentNotes } })));
  return Response.json({ count: qrIds.length, restaurantId: restaurant._id }, { status: 201 });
}

export async function PATCH(req) {
  const employee = await requireRole("EMPLOYEE");
  if (!employee) return Response.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json();
  const qrId = body.qrId || (Array.isArray(body.qrIds) ? body.qrIds[0] : null);
  if (!qrId || !body.businessName || !body.contactPerson || !body.loginEmail) {
    return Response.json({ error: "QR code, business name, contact person and login email are required" }, { status: 400 });
  }
  await connectDB();
  const qr = await QRCode.findOne({ _id: qrId, assignedTo: employee._id, status: "ACTIVE" }).select("restaurant");
  if (!qr?.restaurant) return Response.json({ error: "Active QR code not found" }, { status: 404 });
  const restaurant = await Restaurant.findOneAndUpdate(
    { _id: qr.restaurant, owner: employee._id },
    {
      $set: {
        businessName: body.businessName,
        category: body.category || "business",
        location: body.location || "",
        contactPerson: body.contactPerson,
        phone: body.phone || "",
        loginEmail: body.loginEmail,
        socialLinks: Array.isArray(body.socialLinks) ? body.socialLinks.filter((x) => x.title && x.value) : [],
        media: body.media || [],
        directLink: Boolean(body.directLink),
        salePrice: body.salePrice ? Number(body.salePrice) : null,
        paymentNotes: body.paymentNotes || "",
      },
    },
    { new: true },
  );
  if (!restaurant) return Response.json({ error: "Restaurant profile not found" }, { status: 404 });
  return Response.json({ updated: true, restaurantId: restaurant._id });
}
