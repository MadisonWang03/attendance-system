import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    const records = await prisma.attendanceRecord.findMany({
      where: userId ? { userId: Number(userId) } : {},
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: {
        checkTime: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      records,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "获取打卡记录失败" },
      { status: 500 }
    );
  }
}