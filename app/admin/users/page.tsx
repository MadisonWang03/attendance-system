"use client";

import { useEffect, useMemo, useState } from "react";

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
};

type RecordItem = {
  id: number;
  checkType: string;
  checkTime: string;
  status: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
  };
};

export default function AdminUsersPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
const [users, setUsers] = useState<User[]>([]);
const [records, setRecords] = useState<RecordItem[]>([]);
const [message, setMessage] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("");

  const totalEmployees = useMemo(
    () => users.filter((u) => u.role === "employee").length,
    [users]
  );

  const totalAdmins = useMemo(
    () => users.filter((u) => u.role === "admin").length,
    [users]
  );

  const todayRecordCount = useMemo(() => {
    const today = new Date().toDateString();
    return records.filter(
      (r) => new Date(r.checkTime).toDateString() === today
    ).length;
  }, [records]);

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();

      if (data.success) {
        setUsers(data.users);
      } else {
        setMessage("获取员工列表失败");
      }
    } catch {
      setMessage("获取员工列表失败");
    }
  };

  const fetchRecords = async (userId?: string) => {
    try {
      const url =
        userId && userId !== ""
          ? `/api/admin/records?userId=${userId}`
          : "/api/admin/records";

      const res = await fetch(url);
      const data = await res.json();

      if (data.success) {
        setRecords(data.records);
      } else {
        setMessage("获取打卡记录失败");
      }
    } catch {
      setMessage("获取打卡记录失败");
    }
  };

  useEffect(() => {
  const savedUser = localStorage.getItem("user");

  // ❌ 没登录 → 踢回首页
  if (!savedUser) {
    window.location.href = "/";
    return;
  }

  const parsedUser = JSON.parse(savedUser);
  setCurrentUser(parsedUser);

  // ❌ 不是 admin → 踢回 dashboard
  if (parsedUser.role !== "admin") {
    alert("你没有权限访问管理员后台");
    window.location.href = "/dashboard";
    return;
  }

  // ✅ 只有 admin 才会执行
  fetchUsers();
  fetchRecords();
}, []);

  const handleCreateUser = async () => {
    if (!name || !email || !password) {
      setMessage("请填写完整信息");
      return;
    }

    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();
      setMessage(data.message);

      if (data.success) {
        setName("");
        setEmail("");
        setPassword("");
        fetchUsers();
      }
    } catch {
      setMessage("新增员工失败");
    }
  };

  const handleDeleteUser = async (id: number) => {
    const confirmed = window.confirm("确定要删除这个员工吗？");
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "DELETE",
      });

      const data = await res.json();
      setMessage(data.message);

      if (data.success) {
        fetchUsers();
        fetchRecords(selectedUserId);
      }
    } catch {
      setMessage("删除员工失败");
    }
  };

  const handleFilterRecords = async (userId: string) => {
    setSelectedUserId(userId);
    fetchRecords(userId);
  };
  const handleLogout = () => {
  localStorage.removeItem("user");
  window.location.href = "/";
};

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="border-b bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-800">
              企业考勤管理后台
              <p className="mb-4 text-red-500">
  当前登录账号：{currentUser?.name} / {currentUser?.email} / {currentUser?.role}
</p>
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              员工管理、打卡记录、后台运营总览
            </p>
          </div>
          <div className="flex items-center gap-3">
  <div className="rounded-2xl bg-slate-50 px-4 py-3 text-right">
    <p className="text-xs text-slate-400">管理员控制台</p>
    <p className="text-sm font-semibold text-slate-700">Attendance Admin Panel</p>
  </div>

  <button
    onClick={handleLogout}
    className="rounded-xl bg-red-500 px-4 py-3 text-sm font-medium text-white hover:bg-red-600"
  >
    退出登录
  </button>
</div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <section className="mb-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">员工总数</p>
            <p className="mt-2 text-3xl font-bold text-slate-800">{totalEmployees}</p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">管理员数量</p>
            <p className="mt-2 text-3xl font-bold text-slate-800">{totalAdmins}</p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">今日打卡次数</p>
            <p className="mt-2 text-3xl font-bold text-slate-800">{todayRecordCount}</p>
          </div>
        </section>

        <section className="mb-8 rounded-3xl bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-800">新增员工</h2>
              <p className="text-sm text-slate-500">创建新的员工登录账号</p>
            </div>
            {message && (
              <div className="rounded-xl bg-slate-100 px-4 py-2 text-sm text-slate-700">
                {message}
              </div>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <input
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-blue-500"
              placeholder="请输入姓名"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <input
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-blue-500"
              placeholder="请输入邮箱"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-blue-500"
              type="password"
              placeholder="请输入初始密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            onClick={handleCreateUser}
            className="mt-5 rounded-xl bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700"
          >
            创建员工账号
          </button>
        </section>

        <section className="mb-8 rounded-3xl bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-800">员工列表</h2>
              <p className="text-sm text-slate-500">查看当前所有系统账号</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full overflow-hidden rounded-2xl">
              <thead>
                <tr className="bg-slate-100 text-left text-sm text-slate-600">
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">姓名</th>
                  <th className="px-4 py-3">邮箱</th>
                  <th className="px-4 py-3">角色</th>
                  <th className="px-4 py-3">操作</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-slate-100 bg-white text-sm text-slate-700"
                  >
                    <td className="px-4 py-4">{user.id}</td>
                    <td className="px-4 py-4 font-medium">{user.name}</td>
                    <td className="px-4 py-4">{user.email}</td>
                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          user.role === "admin"
                            ? "bg-purple-100 text-purple-700"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-4">
  {currentUser?.id === user.id ? (
    <span className="rounded-lg bg-slate-200 px-3 py-2 text-slate-500">
      当前账号不可删
    </span>
  ) : (
    <button
      onClick={() => handleDeleteUser(user.id)}
      className="rounded-lg bg-red-500 px-3 py-2 text-white transition hover:bg-red-600"
    >
      删除
    </button>
  )}
</td>
                  </tr>
                ))}

                {users.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-sm text-slate-400"
                    >
                      暂无员工数据
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-800">打卡记录</h2>
              <p className="text-sm text-slate-500">查看所有员工上下班打卡情况</p>
            </div>

            <select
              value={selectedUserId}
              onChange={(e) => handleFilterRecords(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500"
            >
              <option value="">全部员工</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full overflow-hidden rounded-2xl">
              <thead>
                <tr className="bg-slate-100 text-left text-sm text-slate-600">
                  <th className="px-4 py-3">员工</th>
                  <th className="px-4 py-3">邮箱</th>
                  <th className="px-4 py-3">类型</th>
                  <th className="px-4 py-3">状态</th>
                  <th className="px-4 py-3">时间</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr
                    key={record.id}
                    className="border-b border-slate-100 bg-white text-sm text-slate-700"
                  >
                    <td className="px-4 py-4 font-medium">{record.user.name}</td>
                    <td className="px-4 py-4">{record.user.email}</td>
                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          record.checkType === "check_in"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-orange-100 text-orange-700"
                        }`}
                      >
                        {record.checkType === "check_in" ? "上班" : "下班"}
                      </span>
                    </td>
                    <td className="px-4 py-4">
  <span
    className={`rounded-full px-3 py-1 text-xs font-medium ${
      record.status === "late"
        ? "bg-red-100 text-red-700"
        : record.status === "early_leave"
        ? "bg-yellow-100 text-yellow-700"
        : "bg-green-100 text-green-700"
    }`}
  >
    {record.status === "late"
      ? "迟到"
      : record.status === "early_leave"
      ? "早退"
      : "正常"}
  </span>
</td>
                    <td className="px-4 py-4">
                      {new Date(record.checkTime).toLocaleString("zh-CN")}
                    </td>
                  </tr>
                ))}

                {records.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-sm text-slate-400"
                    >
                      暂无打卡记录
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}