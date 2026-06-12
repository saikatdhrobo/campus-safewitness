import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthPayload } from "@/lib/auth";
import { generateTrackingToken } from "@/lib/crypto";
import { submitReportSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = submitReportSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { category, description, location, attachmentUrls, isAnonymous } = parsed.data;

    let userId: string | null = null;

    if (!isAnonymous) {
      const payload = getAuthPayload(request);
      if (!payload) {
        return NextResponse.json(
          { error: "Authentication required for non-anonymous reports" },
          { status: 401 }
        );
      }
      userId = payload.userId;
    }

    const trackingToken = generateTrackingToken();

    const report = await prisma.incidentReport.create({
      data: {
        trackingToken,
        userId,
        category,
        description,
        location,
        attachmentUrls,
        isAnonymous,
        status: "PENDING",
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: userId ?? "00000000-0000-0000-0000-000000000000",
        action: `REPORT_SUBMITTED:${report.id}`,
        ipAddress: request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip") ?? "unknown",
        metadata: { category, isAnonymous, reportId: report.id },
      },
    });

    return NextResponse.json(
      {
        message: "Report submitted successfully",
        trackingToken: report.trackingToken,
        reportId: report.id,
        status: report.status,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Submit report error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
