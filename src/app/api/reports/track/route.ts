import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { trackReportSchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get("token");
    if (!token) {
      return NextResponse.json(
        { error: "Query parameter 'token' is required" },
        { status: 400 }
      );
    }

    const parsed = trackReportSchema.safeParse({ token });
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid token format" },
        { status: 400 }
      );
    }

    const report = await prisma.incidentReport.findUnique({
      where: { trackingToken: token },
      include: {
        investigations: {
          select: {
            id: true,
            notes: true,
            actionTaken: true,
            createdAt: true,
          },
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!report) {
      return NextResponse.json(
        { error: "No report found with the provided token" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      status: report.status,
      category: report.category,
      description: report.description,
      location: report.location,
      createdAt: report.createdAt,
      updatedAt: report.updatedAt,
      logs: report.investigations,
    });
  } catch (error) {
    console.error("Track report error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
