"use client";

import { useState } from "react";
import { UserPlus, Trash2, Shield } from "lucide-react";
import type { SafeAdminUser } from "@/components/admin/AdminConsole";
import type { AdminSession } from "@/lib/auth";
import type { AdminRole } from "@/types/cms";

export function UsersTab({
  users,
  session,
  onRefresh,
  notify,
}: {
  users: SafeAdminUser[];
  session: AdminSession;
  onRefresh: () => Promise<void>;
  notify: (type: "success" | "error", text: string) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<AdminRole>("staff");

  const isAdmin = session.role === "admin";

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role }),
    });
    const json = await res.json();
    if (!res.ok) notify("error", json.error || "Unable to create user.");
    else {
      notify("success", `Created ${role} account for ${name}.`);
      setName("");
      setEmail("");
      setPassword("");
      await onRefresh();
    }
  };

  const updateUser = async (
    id: string,
    patch: { role?: AdminRole; active?: boolean }
  ) => {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    const json = await res.json();
    if (!res.ok) notify("error", json.error || "Update failed.");
    else {
      notify("success", "Team permissions updated.");
      await onRefresh();
    }
  };

  const deleteUser = async (id: string) => {
    if (!confirm("Remove this team member permanently?")) return;
    const res = await fetch(`/api/admin/users?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (!res.ok) notify("error", json.error || "Delete failed.");
    else {
      notify("success", "Team member removed.");
      await onRefresh();
    }
  };

  return (
    <div className="space-y-6">
      {/* Role Permissions Legend */}
      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            role: "Admin",
            desc: "Full access: tours, CRM, media, site settings, scaling actions, backups, and team RBAC.",
          },
          {
            role: "Manager",
            desc: "Manage & delete tours, inquiries, gallery, reviews, FAQs, and edit site settings.",
          },
          {
            role: "Staff",
            desc: "Create/edit draft & live tours, respond to inquiries, upload media, and update notes.",
          },
        ].map((r) => (
          <div
            key={r.role}
            className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <p className="flex items-center gap-1.5 text-sm font-extrabold text-[#002b4d]">
              <Shield className="h-4 w-4 text-[#00a8f3]" />
              {r.role} Role
            </p>
            <p className="mt-1.5 text-xs text-slate-600">{r.desc}</p>
          </div>
        ))}
      </div>

      {/* Add User Form */}
      {isAdmin && (
        <form
          onSubmit={handleCreate}
          className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 className="text-base font-extrabold text-[#002b4d]">
            Add Team Member
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input
              required
              placeholder="Full Name *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              required
              type="email"
              placeholder="Email Address *"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              required
              type="password"
              minLength={8}
              placeholder="Password (min 8 chars) *"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as AdminRole)}
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold"
            >
              <option value="staff">Staff</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-[#003b66] px-6 py-2.5 text-xs font-bold text-white"
            >
              <UserPlus className="h-4 w-4" />
              Create Team Account
            </button>
          </div>
        </form>
      )}

      {/* Team Table */}
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="divide-y divide-slate-100">
          {users.map((u) => (
            <div
              key={u.id}
              className="flex flex-wrap items-center justify-between gap-4 p-5"
            >
              <div>
                <p className="text-sm font-extrabold text-[#002b4d]">
                  {u.name}{" "}
                  {u.id === session.userId && (
                    <span className="ml-1 rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-[#0076b3]">
                      You
                    </span>
                  )}
                </p>
                <p className="text-xs text-slate-500">{u.email}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  disabled={!isAdmin || u.id === session.userId}
                  value={u.role}
                  onChange={(e) =>
                    updateUser(u.id, { role: e.target.value as AdminRole })
                  }
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold uppercase disabled:opacity-60"
                >
                  <option value="staff">Staff</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>

                <button
                  type="button"
                  disabled={!isAdmin || u.id === session.userId}
                  onClick={() => updateUser(u.id, { active: !u.active })}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold disabled:opacity-50 ${
                    u.active
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {u.active ? "Active" : "Suspended"}
                </button>

                {isAdmin && u.id !== session.userId && (
                  <button
                    type="button"
                    onClick={() => deleteUser(u.id)}
                    className="rounded-xl bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
