import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userId = Number(id);

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "无效的员工ID" },
        { status: 400 }
      );
    }

    await prisma.attendanceRecord.deleteMany({
      where: { userId },
    });

    await prisma.user.delete({
      where: { id: userId },
    });

    return NextResponse.json({
      success: true,
      message: "员工删除成功",
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "删除员工失败" },
      { status: 500 }
    );
  }
}