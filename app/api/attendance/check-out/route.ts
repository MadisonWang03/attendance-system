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

    const existingCheckOut = await prisma.attendanceRecord.findFirst({
      where: {
        userId,
        checkType: "check_out",
        checkTime: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
    });

    if (existingCheckOut) {
      return NextResponse.json({
        success: false,
        message: "今天已经打过下班卡了",
      });
    }

    const existingCheckIn = await prisma.attendanceRecord.findFirst({
      where: {
        userId,
        checkType: "check_in",
        checkTime: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
    });

    if (!existingCheckIn) {
      return NextResponse.json({
        success: false,
        message: "请先进行上班打卡",
      });
    }
const workEndTime = new Date(now);
workEndTime.setHours(18, 0, 0, 0);

const status = now < workEndTime ? "early_leave" : "normal";

await prisma.attendanceRecord.create({
  data: {
    userId,
    recordDate: startOfDay,
    checkType: "check_out",
    checkTime: now,
    status,
  },
});

    return NextResponse.json({
      success: true,
      message: "下班打卡成功",
    });
  } catch (error) {
    console.error("Check-out error:", error);

    return NextResponse.json(
      { success: false, message: "下班打卡失败" },
      { status: 500 }
    );
  }
}