"use client";

import { useState, type FormEvent } from "react";
import { ShieldCheck, KeyRound, UserCheck, LogOut, Save, Loader2 } from "lucide-react";
import { useAdminAuth } from "@/components/admin/AdminAuthContext";
import { useToast } from "@/components/admin/ToastProvider";
import ImageUploadField from "@/components/admin/ui/ImageUploadField";
import { adminFetch } from "@/lib/admin/client";
import { formatDateTime, getInitials } from "@/lib/admin/utils";
import type { PublicAdminUser } from "@/lib/admin/types";

export default function AdminProfilePage() {
  const { user, setUser, logout } = useAdminAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [avatar, setAvatar] = useState(user.avatar);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const data = await adminFetch<{ user: PublicAdminUser }>(
        "/api/admin/profile",
        {
          method: "PATCH",
          body: JSON.stringify({ name, email, avatar }),
        }
      );
      setUser(data.user);
      showToast("Profile updated successfully.");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to update profile.",
        "error"
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      showToast("New password must be at least 6 characters.", "error");
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast("New password and confirmation do not match.", "error");
      return;
    }

    setSavingPassword(true);
    try {
      const data = await adminFetch<{ user: PublicAdminUser; message: string }>(
        "/api/admin/profile/password",
        {
          method: "POST",
          body: JSON.stringify({
            currentPassword,
            newPassword,
            confirmPassword,
          }),
        }
      );
      setUser(data.user);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      showToast(data.message || "Password updated securely.");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to change password.",
        "error"
      );
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#191C19]">
          Profile & Security
        </h2>
        <p className="mt-1 text-xs text-[#191C19]/55">
          Manage your administrator details, avatar, and password.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Account Card */}
        <div className="ql-glass rounded-[22px] p-6">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[#191C19] text-2xl font-bold text-white shadow-[0_12px_28px_rgba(25,28,25,0.16)]">
              {user.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                getInitials(user.name)
              )}
            </div>
            <h3 className="mt-4 text-lg font-semibold text-[#191C19]">
              {user.name}
            </h3>
            <p className="text-xs text-[#191C19]/55">@{user.username}</p>
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#E6EFE7] px-3 py-1 text-[11px] font-semibold text-[#3C6044]">
              <ShieldCheck size={13} />
              {user.roleTitle}
            </span>
          </div>

          <div className="mt-6 space-y-2.5 border-t border-black/[0.06] pt-5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#191C19]/50">Email</span>
              <span className="font-medium text-[#191C19]">{user.email}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#191C19]/50">Account Type</span>
              <span className="font-medium capitalize text-[#191C19]">
                {user.role.replace("_", " ")}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#191C19]/50">Last Login</span>
              <span className="font-medium text-[#191C19]">
                {formatDateTime(user.lastLoginAt)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#191C19]/50">Member Since</span>
              <span className="font-medium text-[#191C19]">
                {formatDateTime(user.createdAt)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#191C19]/50">Permissions</span>
              <span className="font-medium text-[#191C19]">
                {user.role === "super_admin"
                  ? "Full Access"
                  : `${user.permissions.length} assigned`}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void logout()}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#FCE5E5] py-3 text-xs font-semibold text-[#8E2A2A] transition-colors hover:bg-[#F7D2D2]"
          >
            <LogOut size={15} />
            Sign Out Securely
          </button>
        </div>

        {/* Forms */}
        <div className="space-y-6 xl:col-span-2">
          <form
            onSubmit={handleSaveProfile}
            className="ql-glass rounded-[22px] p-6"
          >
            <div className="mb-5 flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EDE8F7] text-[#554283]">
                <UserCheck size={17} />
              </span>
              <div>
                <h3 className="text-base font-semibold text-[#191C19]">
                  Account Information
                </h3>
                <p className="text-xs text-[#191C19]/50">
                  Update your display name, email address, and avatar.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="ql-input h-11 w-full rounded-2xl px-4 text-sm text-[#191C19]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="ql-input h-11 w-full rounded-2xl px-4 text-sm text-[#191C19]"
                />
              </div>
            </div>

            <div className="mt-4">
              <ImageUploadField
                label="Profile Avatar"
                value={avatar}
                onChange={setAvatar}
              />
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center gap-2 rounded-full bg-[#191C19] px-6 py-2.5 text-xs font-semibold text-white transition-transform hover:scale-[1.02] disabled:opacity-60"
              >
                {savingProfile ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Save size={14} />
                )}
                Save Profile
              </button>
            </div>
          </form>

          <form
            onSubmit={handleChangePassword}
            className="ql-glass rounded-[22px] p-6"
          >
            <div className="mb-5 flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FAF2D6] text-[#7D6116]">
                <KeyRound size={17} />
              </span>
              <div>
                <h3 className="text-base font-semibold text-[#191C19]">
                  Change Password
                </h3>
                <p className="text-xs text-[#191C19]/50">
                  {user.mustChangePassword
                    ? "Replace the temporary initial password with a strong unique password."
                    : "Updating your password will sign out any other active sessions."}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                  Current Password
                </label>
                <input
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  className="ql-input h-11 w-full rounded-2xl px-4 text-sm text-[#191C19]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                  New Password
                </label>
                <input
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={6}
                  className="ql-input h-11 w-full rounded-2xl px-4 text-sm text-[#191C19]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#191C19]/75">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                  className="ql-input h-11 w-full rounded-2xl px-4 text-sm text-[#191C19]"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="submit"
                disabled={savingPassword}
                className="inline-flex items-center gap-2 rounded-full bg-[#5F7F66] px-6 py-2.5 text-xs font-semibold text-white transition-transform hover:scale-[1.02] hover:bg-[#4F6C56] disabled:opacity-60"
              >
                {savingPassword ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <KeyRound size={14} />
                )}
                Update Password
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
