import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { z } from "zod";

const investigationSchema = z.object({
  notes: z.string().optional().default(""),
  actionTaken: z.string().min(1, "Action taken is required"),
});

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const payload = requireAuth(request);
    if (!hasPermission(payload.role as any, "investigate:report")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();
    const parsed = investigationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
    }

    const report = await prisma.incidentReport.findUnique({ where: { id } });
    if (!report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }

    const log = await prisma.investigationLog.create({
      data: {
        reportId: id,
        officerId: payload.userId,
        notes: parsed.data.notes,
        actionTaken: parsed.data.actionTaken,
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: payload.userId,
        action: `INVESTIGATION_ADDED:${id}`,
        ipAddress: request.headers.get("x-forwarded-for") ?? "unknown",
        metadata: { reportId: id, logId: log.id, actionTaken: parsed.data.actionTaken },
      },
    });

    return NextResponse.json({ log }, { status: 201 });
  } catch (error: any) {
    if (error.message === "Unauthorized") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (error.message?.includes("Forbidden")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    console.error("Create investigation error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
