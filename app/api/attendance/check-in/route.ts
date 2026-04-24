import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId } = body;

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

    const existingRecord = await prisma.attendanceRecord.findFirst({
      where: {
        userId,
        checkType: "check_in",
        checkTime: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
    });

    if (existingRecord) {
      return NextResponse.json({
        success: false,
        message: "今天已经打过上班卡了",
      });
    }
    const workStartTime = new Date(now);
workStartTime.setHours(9, 0, 0, 0);

const status = now > workStartTime ? "late" : "normal";

    await prisma.attendanceRecord.create({
      data: {
        userId,
        recordDate: startOfDay,
        checkType: "check_in",
        checkTime: now,
        status,
      },
    });

    return NextResponse.json({
      success: true,
      message: "上班打卡成功",
    });
  } catch (error) {
    console.error("Check-in error:", error);

    return NextResponse.json(
      { success: false, message: "打卡失败" },
      { status: 500 }
    );
  }
}