import PDFDocument, { registerStdFonts } from "pdfkit";
import Helvetica from "pdfkit/standard-fonts/Helvetica";
import QRCode from "qrcode";
import { connectDB } from "@/lib/db";
import { QRCode as QRCodeModel } from "@/lib/models";
import { requireRole } from "@/lib/auth";

// Bulk QR generation uses Node-only PDFKit APIs and may take longer than the default limit.
export const maxDuration = 60;

// Next.js bundles route handlers, so pdfkit cannot resolve its standard font files at runtime.
registerStdFonts(Helvetica);

const allowedStatuses = new Set(["AVAILABLE", "ASSIGNED", "ACTIVE", "INACTIVE", "BLOCKED"]);

function getLimit(value) {
  if (String(value).toUpperCase() === "ALL") return 100;
  const limit = Number(value);
  return Number.isInteger(limit) && limit > 0 ? Math.min(limit, 100) : 20;
}

async function createPdf(codes, origin) {
  const document = new PDFDocument({ autoFirstPage: false, margin: 36 });
  const chunks = [];
  const finished = new Promise((resolve, reject) => {
    document.on("data", (chunk) => chunks.push(chunk));
    document.once("end", () => resolve(Buffer.concat(chunks)));
    document.once("error", reject);
  });

  const qrImages = await Promise.all(codes.map(async (code) => {
    const landingUrl = `${origin}/q/${encodeURIComponent(code.token)}`;
    const qrData = await QRCode.toBuffer(landingUrl, { errorCorrectionLevel: "M", margin: 2, width: 260 });
    return qrData;
  }));

  for (const image of qrImages) {
    document.addPage({ size: "A4", margin: 0 });
    document.save();
    document.rect(0, 0, 595.28, 841.89).fill("#f8fafc");
    document.roundedRect(92, 108, 411, 626, 28).fill("#ffffff");
    document.restore();
    document.image(image, 150, 285, { width: 295, height: 295 });
    document.fillColor("#475569").fontSize(11).font("Helvetica").text("Point your phone camera at this QR code", 92, 650, { width: 411, align: "center" });
  }

  document.end();
  return finished;
}

export async function GET(request) {
  try {
    const user = await requireRole("SUPER_ADMIN", "EMPLOYEE");
    if (!user) return Response.json({ error: "Forbidden" }, { status: 403 });

    const url = new URL(request.url);
    const forwardedHost = request.headers.get("x-forwarded-host");
    const forwardedProto = request.headers.get("x-forwarded-proto") || "https";
    const origin = forwardedHost ? `${forwardedProto}://${forwardedHost.split(",")[0].trim()}` : url.origin;
    const ids = [...new Set((url.searchParams.get("ids") || "").split(",").filter(Boolean))];
    const query = ids.length ? { _id: { $in: ids } } : {};

    if (user.role === "EMPLOYEE") {
      query.assignedTo = user._id;
    } else {
      const status = String(url.searchParams.get("status") || "ALL").toUpperCase();
      const search = String(url.searchParams.get("search") || "").trim();
      if (status !== "ALL") {
        if (!allowedStatuses.has(status)) return Response.json({ error: "Invalid QR status" }, { status: 400 });
        query.status = status;
      }
      if (search) query.$or = [{ token: { $regex: search, $options: "i" } }, { serial: { $regex: search, $options: "i" } }];
    }

    await connectDB();
    const codes = await QRCodeModel.find(query).sort({ createdAt: 1 }).limit(getLimit(url.searchParams.get("limit"))).select("token serial status").lean();
    if (!codes.length) return Response.json({ error: "No QR codes found for download" }, { status: 404 });
    const pdf = await createPdf(codes, origin);
    const suffix = String(codes.length === 1 ? codes[0].serial : `${codes.length}-qrs`).replace(/[^a-zA-Z0-9._-]/g, "-");
    return new Response(new Uint8Array(pdf), { headers: { "Content-Type": "application/pdf", "Content-Length": String(pdf.length), "Content-Disposition": `attachment; filename="${suffix}.pdf"`, "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("QR download failed:", error);
    return Response.json({ error: "Unable to generate QR PDF" }, { status: 500 });
  }
}
