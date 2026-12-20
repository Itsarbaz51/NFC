import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";

export async function GET() {
    try {
        const res = await connectDB();
        console.log(res);

        return NextResponse.json({
            success: true,
            message: "API is running",
            database: "Connected",
        });
    } catch (error) {
        console.log(error);

        return NextResponse.json(
            {
                success: false,
                message: "Database connection failed",
            },
            { status: 500 }
        );
    }
}