import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { z } from "zod";

const statusUpdateSchema = z.object({
  status: z.enum(["PENDING", "INVESTIGATING", "RESOLVED"]),
});

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const payload = requireAuth(request);
    if (!hasPermission(payload.role as any, "view:all_reports")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const report = await prisma.incidentReport.findUnique({
      where: { id },
      include: {
        investigations: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }

    return NextResponse.json({ report });
  } catch (error: any) {
    if (error.message === "Unauthorized") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    console.error("Get report error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const payload = requireAuth(request);
    if (!hasPermission(payload.role as any, "investigate:report")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();
    const parsed = statusUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid status", details: parsed.error.flatten() }, { status: 400 });
    }

    const existing = await prisma.incidentReport.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }

    const report = await prisma.incidentReport.update({
      where: { id },
      data: { status: parsed.data.status },
    });

    await prisma.auditLog.create({
      data: {
        userId: payload.userId,
        action: `STATUS_CHANGED:${id}:${existing.status}->${parsed.data.status}`,
        ipAddress: request.headers.get("x-forwarded-for") ?? "unknown",
        metadata: { reportId: id, from: existing.status, to: parsed.data.status },
      },
    });

    return NextResponse.json({ report });
  } catch (error: any) {
    if (error.message === "Unauthorized") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (error.message?.includes("Forbidden")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    console.error("Update report error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
