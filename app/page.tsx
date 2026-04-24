"use client";

import { useState } from "react";

export default function Home() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = async () => {
    setMessage("登录中...");

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

    const data = await res.json();

if (data.success) {
  localStorage.setItem("user", JSON.stringify(data.user));
  setMessage("登录成功，正在跳转...");
  setTimeout(() => {
    window.location.href = "/dashboard";
  }, 1000);
} else {
  setMessage(data.message);
}
    } catch (error) {
      setMessage("请求失败");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen gap-6">
      <h1 className="text-3xl font-bold">智能打卡系统</h1>

      <input
        type="text"
        placeholder="邮箱"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="border p-2 rounded w-64"
      />

      <input
        type="password"
        placeholder="密码"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="border p-2 rounded w-64"
      />

      <button
        onClick={handleLogin}
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        登录
      </button>

      {message && <p>{message}</p>}
    </div>
  );
}