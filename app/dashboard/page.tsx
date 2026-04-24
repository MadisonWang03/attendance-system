"use client";

import { useEffect, useMemo, useState } from "react";

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
};

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [message, setMessage] = useState("");
  const [currentTime, setCurrentTime] = useState("");
  const [checkInDone, setCheckInDone] = useState(false);
  const [checkOutDone, setCheckOutDone] = useState(false);
  const [checkInTime, setCheckInTime] = useState("");
  const [checkOutTime, setCheckOutTime] = useState("");
  const [todayStatus, setTodayStatus] = useState("未打卡");
  const [loading, setLoading] = useState(false);

  const fetchTodayStatus = async (userId: number) => {
    const res = await fetch("/api/attendance/today", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userId }),
    });

    const data = await res.json();

    if (data.success) {
      const checkIn = data.checkIn;
      const checkOut = data.checkOut;

      setCheckInDone(Boolean(checkIn));
      setCheckOutDone(Boolean(checkOut));

      setCheckInTime(
        checkIn ? new Date(checkIn.checkTime).toLocaleString("zh-CN") : ""
      );

      setCheckOutTime(
        checkOut ? new Date(checkOut.checkTime).toLocaleString("zh-CN") : ""
      );

      if (!checkIn && !checkOut) {
        setTodayStatus("未打卡");
      } else if (checkIn?.status === "late" && checkOut?.status === "early_leave") {
        setTodayStatus("迟到 / 早退");
      } else if (checkIn?.status === "late") {
        setTodayStatus("迟到");
      } else if (checkOut?.status === "early_leave") {
        setTodayStatus("早退");
      } else if (checkIn && checkOut) {
        setTodayStatus("正常");
      } else {
        setTodayStatus("已上班，未下班");
      }
    }
  };

  useEffect(() => {
    const savedUser = localStorage.getItem("user");

    if (!savedUser) {
      window.location.href = "/";
      return;
    }

    const parsedUser = JSON.parse(savedUser);
    setUser(parsedUser);
    fetchTodayStatus(parsedUser.id);
  }, []);

  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(
        new Date().toLocaleString("zh-CN", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };

    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const statusText = useMemo(() => {
    if (checkInDone && checkOutDone) return "今日已完成上下班打卡";
    if (checkInDone && !checkOutDone) return "今日已上班打卡，未下班打卡";
    return "今日尚未打卡";
  }, [checkInDone, checkOutDone]);

  const handleCheckIn = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const res = await fetch("/api/attendance/check-in", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ userId: user.id }),
      });

      const data = await res.json();
      setMessage(data.message);
      fetchTodayStatus(user.id);
    } catch {
      setMessage("上班打卡失败");
    } finally {
      setLoading(false);
    }
  };

  const handleCheckOut = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const res = await fetch("/api/attendance/check-out", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ userId: user.id }),
      });

      const data = await res.json();
      setMessage(data.message);
      fetchTodayStatus(user.id);
    } catch {
      setMessage("下班打卡失败");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="border-b bg-white shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">企业考勤管理系统</h1>
            <p className="text-sm text-gray-500">员工移动端打卡首页</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">当前时间</p>
            <p className="font-semibold text-gray-700">{currentTime}</p>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-6 py-8 md:grid-cols-3">
        <section className="rounded-2xl bg-white p-6 shadow-sm md:col-span-1">
          <h2 className="mb-4 text-lg font-bold text-gray-800">员工信息</h2>

          {user ? (
            <div className="space-y-3 text-sm text-gray-700">
              <div>
                <p className="text-gray-500">姓名</p>
                <p className="font-medium">{user.name}</p>
              </div>
              <div>
                <p className="text-gray-500">邮箱</p>
                <p className="font-medium">{user.email}</p>
              </div>
              <div>
                <p className="text-gray-500">角色</p>
                <p className="font-medium">{user.role}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-500">正在加载用户信息...</p>
          )}
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-sm md:col-span-2">
          <h2 className="mb-4 text-lg font-bold text-gray-800">今日打卡状态</h2>

          <div className="mb-6 rounded-xl border border-blue-100 bg-blue-50 p-4">
            <p className="text-sm text-gray-500">状态概览</p>
            <p className="mt-1 text-lg font-semibold text-gray-800">{statusText}</p>

            <div className="mt-4 grid gap-3 text-sm text-gray-700 md:grid-cols-3">
              <div className="rounded-xl bg-white p-4">
                <p className="text-gray-500">上班时间</p>
                <p className="font-semibold">{checkInTime || "未打卡"}</p>
              </div>

              <div className="rounded-xl bg-white p-4">
                <p className="text-gray-500">下班时间</p>
                <p className="font-semibold">{checkOutTime || "未打卡"}</p>
              </div>

              <div className="rounded-xl bg-white p-4">
                <p className="text-gray-500">今日考勤状态</p>
                <p className="font-semibold">{todayStatus}</p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border bg-white p-4">
              <p className="mb-2 text-sm text-gray-500">上班打卡</p>
              <button
                onClick={handleCheckIn}
                disabled={loading || checkInDone}
                className="w-full rounded-xl bg-green-600 px-4 py-3 font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-green-300"
              >
                {checkInDone ? "已上班打卡" : loading ? "处理中..." : "上班打卡"}
              </button>
            </div>

            <div className="rounded-xl border bg-white p-4">
              <p className="mb-2 text-sm text-gray-500">下班打卡</p>
              <button
                onClick={handleCheckOut}
                disabled={loading || !checkInDone || checkOutDone}
                className="w-full rounded-xl bg-orange-500 px-4 py-3 font-medium text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-orange-300"
              >
                {checkOutDone ? "已下班打卡" : loading ? "处理中..." : "下班打卡"}
              </button>
            </div>
          </div>

          <div className="mt-6 rounded-xl border bg-gray-50 p-4">
            <p className="text-sm text-gray-500">系统消息</p>
            <p className="mt-1 font-medium text-gray-800">
              {message || "请点击上班打卡或下班打卡。"}
            </p>
          </div>

          <div className="mt-6 flex gap-3">
            {user?.role === "admin" && (
              <button
                onClick={() => {
                  window.location.href = "/admin/users";
                }}
                className="rounded-xl bg-blue-600 px-5 py-3 font-medium text-white"
              >
                进入员工管理后台
              </button>
            )}

            <button
              onClick={handleLogout}
              className="rounded-xl bg-gray-700 px-5 py-3 font-medium text-white transition hover:bg-gray-800"
            >
              退出登录
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}