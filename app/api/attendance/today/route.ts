import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { userId } = await req.json();

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "缺少用户ID" },
        { status: 400 }
      );
    }

    const now = new Date();

    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);

    const records = await prisma.attendanceRecord.findMany({
      where: {
        userId,
        checkTime: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
      orderBy: {
        checkTime: "asc",
      },
    });

    const checkIn = records.find((r) => r.checkType === "check_in");
    const checkOut = records.find((r) => r.checkType === "check_out");

    return NextResponse.json({
      success: true,
      checkIn,
      checkOut,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "获取今日状态失败" },
      { status: 500 }
    );
  }
}