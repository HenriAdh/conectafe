import { prisma } from "@/lib/prisma";
import type { ReportTargetType } from "@prisma/client";

export async function createReport(data: {
  reporterId: string;
  targetType: ReportTargetType;
  targetId: string;
  reason: string;
}) {
  return prisma.report.create({ data });
}
