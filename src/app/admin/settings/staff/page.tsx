"use client";

import React, { useEffect, useState } from "react";
import {
  UserPlus,
  ShieldCheck,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Ban,
  UserCheck,
  Pencil,
} from "lucide-react";
import { apiFetch } from "@/lib/api-client";

type StaffRole =
  | "SUPER_ADMIN"
  | "FINANCE_COMPLIANCE"
  | "CAMPAIGN_MANAGER"
  | "FIELD_COORDINATOR";

interface StaffMember {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  role: StaffRole;
  assignedState?: string | null;
  isActive: boolean;
  createdAt?: string;
}

const ROLE_OPTIONS: { value: StaffRole; label: string; badgeClass: string }[] =
  [
    {
      value: "SUPER_ADMIN",
      label: "Super Admin",
      badgeClass: "bg-purple-100 text-purple-800 border-purple-200",
    },
    {
      value: "FINANCE_COMPLIANCE",
      label: "Finance & Compliance",
      badgeClass: "bg-blue-100 text-blue-800 border-blue-200",
    },
    {
      value: "CAMPAIGN_MANAGER",
      label: "Campaign Manager",
      badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
    },
    {
      value: "FIELD_COORDINATOR",
      label: "Field Coordinator",
      badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
    },
  ];

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Gujarat",
  "Haryana",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Tamil Nadu",
  "Telangana",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

export default function StaffManagementPage() {
  const [currentUser] = useState<{
    id?: string;
    role?: string;
    email?: string;
  } | null>(() => getCurrentAdminUser());
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Add Staff Modal State
  const [addOpen, setAddOpen] = useState(false);
  const [savingAdd, setSavingAdd] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<StaffRole>("FIELD_COORDINATOR");
  const [assignedState, setAssignedState] = useState("Bihar");
  const [password, setPassword] = useState("");

  // Edit Role/State Modal State
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [editRole, setEditRole] = useState<StaffRole>("FIELD_COORDINATOR");
  const [editState, setEditState] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  // Grant/Revoke Loading State
  const [togglingId, setTogglingId] = useState<string | null>(null);

  function getCurrentAdminUser(): {
    id?: string;
    role?: string;
    email?: string;
  } | null {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem("user");
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch {
      return null;
    }
  }

  const loadStaff = async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ staff?: StaffMember[] } | StaffMember[]>(
        "/admin/staff"
      );
      const list = Array.isArray(res) ? res : res?.staff ?? [];
      setStaff(list.filter((s) => Boolean(s) && typeof s.id === "string"));
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to load staff members";
      setBanner({ type: "err", text: msg });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser && currentUser.role !== "SUPER_ADMIN") return;
    loadStaff();
  }, [currentUser]);

  if (currentUser && currentUser.role !== "SUPER_ADMIN") {
    return (
      <div className="bg-white border border-red-200 rounded-lg p-6 text-center space-y-2">
        <ShieldCheck className="h-8 w-8 text-red-600 mx-auto" />
        <h2 className="text-sm font-bold text-slate-900">
          Super Admin Access Required
        </h2>
        <p className="text-xs text-slate-500">
          Only users with the SUPER_ADMIN role can view or manage staff
          accounts.
        </p>
      </div>
    );
  }

  const openAddModal = () => {
    setFirstName("");
    setLastName("");
    setEmail("");
    setPhone("");
    setRole("FIELD_COORDINATOR");
    setAssignedState("Bihar");
    setPassword("");
    setAddOpen(true);
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setBanner({
        type: "err",
        text: "Initial password must be at least 8 characters.",
      });
      return;
    }

    setSavingAdd(true);
    setBanner(null);

    try {
      const payload = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim() || undefined,
        role,
        assignedState:
          role === "FIELD_COORDINATOR" ? assignedState.trim() || null : null,
        password,
      };

      const res = await apiFetch<{ staff?: StaffMember } | StaffMember>(
        "/admin/staff",
        {
          method: "POST",
          body: JSON.stringify(payload),
        }
      );

      const created =
        res && typeof res === "object" && "staff" in res && res.staff
          ? res.staff
          : (res as StaffMember);

      if (created?.id) {
        setStaff((prev) => [created, ...prev]);
      } else {
        await loadStaff();
      }

      setBanner({
        type: "ok",
        text: `Staff account created for ${payload.email}.`,
      });
      setAddOpen(false);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to create staff member";
      setBanner({ type: "err", text: msg });
    } finally {
      setSavingAdd(false);
    }
  };

  const openEditModal = (member: StaffMember) => {
    setEditingStaff(member);
    setEditRole(member.role);
    setEditState(member.assignedState || "");
  };

  const handleSaveRoleState = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStaff) return;

    setSavingEdit(true);
    setBanner(null);

    try {
      const payload = {
        role: editRole,
        assignedState:
          editRole === "FIELD_COORDINATOR" ? editState.trim() || null : null,
      };

      const res = await apiFetch<{ staff?: StaffMember } | StaffMember>(
        `/admin/staff/${editingStaff.id}`,
        {
          method: "PATCH",
          body: JSON.stringify(payload),
        }
      );

      const updated =
        res && typeof res === "object" && "staff" in res && res.staff
          ? res.staff
          : { ...editingStaff, ...payload };

      setStaff((prev) =>
        prev.map((s) => (s.id === editingStaff.id ? updated : s))
      );
      setBanner({
        type: "ok",
        text: `Updated role/state for ${editingStaff.firstName} ${editingStaff.lastName}.`,
      });
      setEditingStaff(null);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to update staff member";
      setBanner({ type: "err", text: msg });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleAccess = async (member: StaffMember) => {
    if (member.id === currentUser?.id) return;

    const action = member.isActive ? "revoke" : "grant";
    const confirmText = member.isActive
      ? `Revoke portal access for ${member.firstName} ${member.lastName} (${member.email})? They will be logged out immediately.`
      : `Restore portal access for ${member.firstName} ${member.lastName} (${member.email})?`;

    if (!confirm(confirmText)) return;

    setTogglingId(member.id);
    setBanner(null);

    try {
      await apiFetch(`/admin/staff/${member.id}/${action}`, {
        method: "POST",
      });

      setStaff((prev) =>
        prev.map((s) =>
          s.id === member.id ? { ...s, isActive: !member.isActive } : s
        )
      );
      setBanner({
        type: "ok",
        text:
          action === "revoke"
            ? `Access revoked for ${member.email}.`
            : `Access granted for ${member.email}.`,
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : `Failed to ${action} access`;
      setBanner({ type: "err", text: msg });
    } finally {
      setTogglingId(null);
    }
  };

  const getRoleBadge = (r: StaffRole) => {
    const found = ROLE_OPTIONS.find((opt) => opt.value === r);
    return (
      <span
        className={`inline-flex items-center px-2 py-0.5 rounded border text-[10px] font-semibold ${
          found?.badgeClass ?? "bg-slate-100 text-slate-700 border-slate-200"
        }`}
      >
        {r}
      </span>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-[#0F172A]">
            Staff & Access Control
          </h1>
          <p className="text-xs text-[#475569]">
            Manage admin portal accounts, assign field coordinator states, and
            grant or revoke access.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#14532D] hover:bg-[#166534] text-white text-xs font-semibold"
        >
          <UserPlus className="h-3.5 w-3.5" /> Add Staff Member
        </button>
      </div>

      {banner && (
        <div
          className={`px-4 py-2.5 rounded-lg text-xs font-medium flex items-center justify-between ${
            banner.type === "ok"
              ? "bg-[#DCFCE7] text-[#15803D]"
              : "bg-[#FEE2E2] text-[#B91C1C]"
          }`}
        >
          <div className="flex items-center gap-2">
            {banner.type === "ok" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{banner.text}</span>
          </div>
          <button
            onClick={() => setBanner(null)}
            className="text-xs underline ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold uppercase text-[#475569]">
                <th className="py-2.5 px-3">Name</th>
                <th className="py-2.5 px-3">Email</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Assigned State</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    <Loader2 className="h-4 w-4 animate-spin inline mr-2" />
                    Loading staff accounts...
                  </td>
                </tr>
              ) : staff.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No staff accounts found.
                  </td>
                </tr>
              ) : (
                staff.map((member) => {
                  const isSelf = member.id === currentUser?.id;
                  return (
                    <tr key={member.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-semibold text-slate-900">
                        {member.firstName} {member.lastName}
                        {isSelf && (
                          <span className="ml-2 text-[10px] font-normal px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                            You
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600">
                        {member.email}
                      </td>
                      <td className="py-2.5 px-3">
                        {getRoleBadge(member.role)}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">
                        {member.role === "FIELD_COORDINATOR"
                          ? member.assignedState || "Unassigned"
                          : "—"}
                      </td>
                      <td className="py-2.5 px-3">
                        {member.isActive ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#DCFCE7] text-[#15803D] text-[10px] font-semibold">
                            ACTIVE
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#FEE2E2] text-[#B91C1C] text-[10px] font-semibold">
                            REVOKED
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap space-x-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(member)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#E2E8F0] hover:bg-slate-50 text-slate-700 font-medium"
                        >
                          <Pencil className="h-3 w-3" /> Role / State
                        </button>
                        <button
                          type="button"
                          disabled={isSelf || togglingId === member.id}
                          onClick={() => handleToggleAccess(member)}
                          title={
                            isSelf
                              ? "You cannot revoke your own access"
                              : undefined
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded font-semibold disabled:opacity-40 disabled:cursor-not-allowed ${
                            member.isActive
                              ? "bg-[#FEE2E2] text-[#B91C1C] border border-red-200 hover:bg-red-200/70"
                              : "bg-[#DCFCE7] text-[#15803D] border border-emerald-200 hover:bg-emerald-200/70"
                          }`}
                        >
                          {togglingId === member.id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : member.isActive ? (
                            <>
                              <Ban className="h-3 w-3" /> Revoke
                            </>
                          ) : (
                            <>
                              <UserCheck className="h-3 w-3" /> Grant
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Staff Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-lg shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0F172A]">
                Add Staff Member
              </h3>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleCreateStaff}
              className="p-5 space-y-3 text-xs"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">
                    First Name *
                  </label>
                  <input
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">
                    Last Name *
                  </label>
                  <input
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">
                  Email Address *
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="coordinator@actfoundations.org"
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">
                  Phone (Optional)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+919800000000"
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Role *</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as StaffRole)}
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded bg-white"
                >
                  {ROLE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label} ({opt.value})
                    </option>
                  ))}
                </select>
              </div>

              {role === "FIELD_COORDINATOR" && (
                <div>
                  <label className="block font-semibold mb-1">
                    Assigned State *
                  </label>
                  <select
                    required
                    value={assignedState}
                    onChange={(e) => setAssignedState(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded bg-white"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block font-semibold mb-1">
                  Initial Password (min 8 chars) *
                </label>
                <input
                  required
                  type="password"
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                />
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="px-3.5 py-1.5 rounded border border-[#E2E8F0] text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingAdd}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded bg-[#14532D] hover:bg-[#166534] text-white font-semibold"
                >
                  {savingAdd && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  Create Staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Role / State Modal */}
      {editingStaff && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-lg shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0F172A]">
                Edit Role & State — {editingStaff.firstName}{" "}
                {editingStaff.lastName}
              </h3>
              <button
                type="button"
                onClick={() => setEditingStaff(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleSaveRoleState}
              className="p-5 space-y-3 text-xs"
            >
              <div>
                <label className="block font-semibold mb-1">Role *</label>
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value as StaffRole)}
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded bg-white"
                >
                  {ROLE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label} ({opt.value})
                    </option>
                  ))}
                </select>
              </div>

              {editRole === "FIELD_COORDINATOR" && (
                <div>
                  <label className="block font-semibold mb-1">
                    Assigned State *
                  </label>
                  <select
                    required
                    value={editState}
                    onChange={(e) => setEditState(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded bg-white"
                  >
                    <option value="">Select state...</option>
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingStaff(null)}
                  className="px-3.5 py-1.5 rounded border border-[#E2E8F0] text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded bg-[#14532D] hover:bg-[#166534] text-white font-semibold"
                >
                  {savingEdit && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
