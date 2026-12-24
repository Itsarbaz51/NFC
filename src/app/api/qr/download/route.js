import PDFDocument from "pdfkit";
import QRCode from "qrcode";
import { connectDB } from "@/lib/db";
import { QRCode as QRCodeModel } from "@/lib/models";
import { requireRole } from "@/lib/auth";

const allowedStatuses = new Set(["AVAILABLE", "ASSIGNED", "ACTIVE", "INACTIVE", "BLOCKED"]);

function getLimit(value) {
  if (String(value).toUpperCase() === "ALL") return 500;
  const limit = Number(value);
  return Number.isInteger(limit) && limit > 0 ? Math.min(limit, 500) : 20;
}

function createPdf(codes, origin) {
  return new Promise(async (resolve, reject) => {
    const document = new PDFDocument({ autoFirstPage: false, margin: 36 });
    const chunks = [];
    document.on("data", (chunk) => chunks.push(chunk));
    document.on("end", () => resolve(Buffer.concat(chunks)));
    document.on("error", reject);
    try {
      for (const code of codes) {
        const landingUrl = `${origin}/q/${encodeURIComponent(code.token)}`;
        const qrDataUrl = await QRCode.toDataURL(landingUrl, { errorCorrectionLevel: "M", margin: 2, width: 260 });
        const image = Buffer.from(qrDataUrl.split(",")[1], "base64");
        document.addPage({ size: "A4" });
        document.fontSize(22).font("Helvetica-Bold").text("Tably QR Code", { align: "center" });
        document.image(image, { fit: [260, 260], align: "center" });
        document.moveDown(1);
        document.fontSize(12).font("Helvetica-Bold").text(`Serial: ${code.serial}`, { align: "center" });
        document.font("Helvetica").text(`Token: ${code.token}`, { align: "center" });
        document.text(`Status: ${code.status}`, { align: "center" });
        document.fillColor("#4f46e5").text(landingUrl, { align: "center", link: landingUrl, underline: true });
        document.fillColor("#000000");
      }
      document.end();
    } catch (error) {
      reject(error);
    }
  });
}

export async function GET(request) {
  const user = await requireRole("SUPER_ADMIN", "EMPLOYEE");
  if (!user) return Response.json({ error: "Forbidden" }, { status: 403 });
  const { searchParams, origin } = new URL(request.url);
  const ids = [...new Set((searchParams.get("ids") || "").split(",").filter(Boolean))];
  const query = ids.length ? { _id: { $in: ids } } : {};

  if (user.role === "EMPLOYEE") {
    query.assignedTo = user._id;
  } else {
    const status = String(searchParams.get("status") || "ALL").toUpperCase();
    const search = String(searchParams.get("search") || "").trim();
    if (status !== "ALL") {
      if (!allowedStatuses.has(status)) return Response.json({ error: "Invalid QR status" }, { status: 400 });
      query.status = status;
    }
    if (search) query.$or = [{ token: { $regex: search, $options: "i" } }, { serial: { $regex: search, $options: "i" } }];
  }

  await connectDB();
  const codes = await QRCodeModel.find(query).sort({ createdAt: 1 }).limit(getLimit(searchParams.get("limit"))).select("token serial status").lean();
  if (!codes.length) return Response.json({ error: "No QR codes found for download" }, { status: 404 });
  const pdf = await createPdf(codes, origin);
  const suffix = codes.length === 1 ? codes[0].serial : `${codes.length}-qrs`;
  return new Response(pdf, { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${suffix}.pdf"`, "Cache-Control": "private, no-store" } });
}
