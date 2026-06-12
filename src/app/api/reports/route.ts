import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { IncidentStatus, IncidentCategory } from "@prisma/client";

export async function GET(request: NextRequest) {
  try {
    const payload = requireAuth(request);
    if (!hasPermission(payload.role as any, "view:all_reports")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = request.nextUrl;
    const status = searchParams.get("status") as IncidentStatus | null;
    const category = searchParams.get("category") as IncidentCategory | null;
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
    const pageSize = Math.min(100, Math.max(1, parseInt(searchParams.get("pageSize") ?? "20")));

    const where: any = {};
    if (status && Object.values(IncidentStatus).includes(status)) where.status = status;
    if (category && Object.values(IncidentCategory).includes(category)) where.category = category;

    const [reports, total] = await Promise.all([
      prisma.incidentReport.findMany({
        where,
        select: {
          id: true,
          trackingToken: true,
          category: true,
          status: true,
          isAnonymous: true,
          createdAt: true,
          updatedAt: true,
          location: true,
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.incidentReport.count({ where }),
    ]);

    return NextResponse.json({ reports, total, page, pageSize });
  } catch (error: any) {
    if (error.message === "Unauthorized") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (error.message?.includes("Forbidden")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    console.error("List reports error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
