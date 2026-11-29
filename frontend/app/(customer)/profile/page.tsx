"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import {
  updateProfile,
  updateAvatar,
  updateNotificationPreferences,
  changePassword,
} from "@/lib/api/profile";
import {
  getPushStatus,
  subscribeToPush,
  unsubscribeFromPush,
  type PushStatus,
} from "@/lib/push";
import { isIos, isStandalone } from "@/lib/pwa";
import type { User } from "@/types/auth";
import { Info, LogOut } from "lucide-react";

interface ProfileContentProps {
  user: User;
  refreshUser: () => unknown;
  logout: () => unknown;
  isLoggingOut: boolean;
}

function ProfileContent({
  user,
  refreshUser,
  logout,
  isLoggingOut,
}: ProfileContentProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Profile Form State initialized directly from user prop
  const [fullName, setFullName] = useState(user.fullName || "");
  const [phone, setPhone] = useState(user.phone || "");
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  // Avatar Upload State
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  // Preferences State
  const [inApp, setInApp] = useState(user.notificationPreferences?.inApp ?? true);
  const [emailPref, setEmailPref] = useState(
    user.notificationPreferences?.email ?? true
  );
  const [pushPref, setPushPref] = useState(
    user.notificationPreferences?.push ?? false
  );
  const [pushStatus, setPushStatus] = useState<PushStatus>("off");
  const [pushMessage, setPushMessage] = useState<string | null>(null);
  const [isPushToggling, setIsPushToggling] = useState(false);
  const [prefsSuccess, setPrefsSuccess] = useState<string | null>(null);
  const [isUpdatingPrefs, setIsUpdatingPrefs] = useState(false);

  useEffect(() => {
    getPushStatus().then((status) => {
      setPushStatus(status);
      if (status === "on") {
        setPushPref(true);
      }
    });
  }, []);

  const handlePushToggle = async () => {
    setPushMessage(null);

    if (pushStatus === "blocked") {
      setPushMessage(
        "Notifications are blocked in your browser settings. Please enable notification permissions for Trip Wheels in your browser or device settings."
      );
      return;
    }

    if (pushStatus === "not_supported") {
      if (isIos() && !isStandalone()) {
        setPushMessage(
          "On iPhone, push notifications require adding Trip Wheels to your Home Screen first (Tap Share, then Add to Home Screen)."
        );
      } else {
        setPushMessage("Push notifications are not supported on this browser.");
      }
      return;
    }

    setIsPushToggling(true);

    if (pushStatus === "on") {
      // Unsubscribe
      const result = await unsubscribeFromPush();
      if (result.success) {
        setPushStatus("off");
        setPushPref(false);
        await updateNotificationPreferences({ push: false });
        await refreshUser();
        setPushMessage("Push notifications turned off on this device.");
      } else {
        setPushMessage(result.error || "Failed to turn off push notifications.");
      }
    } else {
      // Subscribe
      const result = await subscribeToPush();
      if (result.success) {
        setPushStatus("on");
        setPushPref(true);
        await updateNotificationPreferences({ push: true });
        await refreshUser();
        setPushMessage("Push notifications enabled. You will receive booking updates on this device.");
      } else {
        setPushMessage(result.error || "Failed to enable push notifications.");
        const current = await getPushStatus();
        setPushStatus(current);
      }
    }

    setIsPushToggling(false);
  };

  // Password State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccess(null);
    setProfileError(null);
    setIsUpdatingProfile(true);

    try {
      await updateProfile({
        fullName: fullName.trim() || undefined,
        phone: phone.trim() || undefined,
      });
      await refreshUser();
      setProfileSuccess("Profile updated successfully.");
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : "Failed to update profile."
      );
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setAvatarError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setAvatarError("Avatar image must be under 5 MB.");
      return;
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setAvatarError("Avatar must be a JPG, PNG, or WebP image.");
      return;
    }

    const preview = URL.createObjectURL(file);
    setAvatarPreview(preview);
    setIsUploadingAvatar(true);

    try {
      await updateAvatar(file);
      await refreshUser();
    } catch (err) {
      setAvatarError(
        err instanceof Error ? err.message : "Failed to upload avatar."
      );
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handlePreferencesSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPrefsSuccess(null);
    setIsUpdatingPrefs(true);

    try {
      await updateNotificationPreferences({
        inApp,
        email: emailPref,
        push: pushPref,
      });
      await refreshUser();
      setPrefsSuccess("Preferences saved.");
    } catch {
      // Ignore preferences error
    } finally {
      setIsUpdatingPrefs(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordSuccess(null);
    setPasswordError(null);

    const regex = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
    if (!regex.test(newPassword)) {
      setPasswordError(
        "New password must be at least 8 characters long and contain at least one letter and one number."
      );
      return;
    }

    setIsChangingPassword(true);

    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setPasswordSuccess("Password changed successfully.");
    } catch (err) {
      setPasswordError(
        err instanceof Error ? err.message : "Failed to change password."
      );
    } finally {
      setIsChangingPassword(false);
    }
  };

  const activeAvatarUrl = avatarPreview || user.avatar?.url;

  return (
    <div className="py-8 sm:py-12">
      <Container size="default">
        <header className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-(--ink) tracking-tight">
            Account Settings
          </h1>
          <p className="mt-1 text-sm text-(--ink-soft)">
            Manage your personal profile, notification preferences, and security.
          </p>
        </header>

        <div className="max-w-2xl space-y-8">
          {/* Personal Information */}
          <section className="rounded-[24px] bg-(--surface) p-6 sm:p-8 border-0 shadow-none">
            <h2 className="text-lg font-bold text-(--ink) mb-5">
              Personal Information
            </h2>

            {/* Avatar Row */}
            <div className="flex items-center gap-5 pb-6 mb-6 border-b border-(--line)">
              <Avatar
                src={activeAvatarUrl}
                name={user.fullName}
                size="lg"
                className="h-16 w-16 text-lg border border-(--line) shrink-0"
              />

              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarFile}
                  className="hidden"
                  id="avatar-upload"
                  disabled={isUploadingAvatar}
                />
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  isLoading={isUploadingAvatar}
                >
                  Change Photo
                </Button>
                <p className="mt-1.5 text-[11px] text-(--ink-soft)">
                  JPG, PNG, or WebP. Max 5 MB.
                </p>
                {avatarError && (
                  <p className="mt-1 text-xs text-red-600 font-medium">{avatarError}</p>
                )}
              </div>
            </div>

            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <Field label="Full Name" htmlFor="profile-fullname" required>
                <Input
                  id="profile-fullname"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  disabled={isUpdatingProfile}
                />
              </Field>

              <Field label="Email Address" htmlFor="profile-email">
                <Input
                  id="profile-email"
                  value={user.email}
                  disabled
                  readOnly
                  className="bg-(--surface-dark)/40 text-(--ink-soft) cursor-not-allowed"
                />
                <span className="text-[11px] text-(--ink-soft) mt-1 block">
                  Email cannot be changed directly. Contact support if you need assistance.
                </span>
              </Field>

              <Field label="Phone Number" htmlFor="profile-phone" required>
                <Input
                  id="profile-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  disabled={isUpdatingProfile}
                />
              </Field>

              {/* Required advisory notice from prompt */}
              <div className="rounded-[16px] bg-white p-4 text-xs text-(--ink-soft) shadow-2xs">
                <strong className="font-bold text-(--ink)">Please note: </strong>
                Changing your phone number requires re-confirmation by our support team, and resets confirmation until verified.
              </div>

              {profileSuccess && (
                <div className="rounded-[16px] border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800 font-medium">
                  {profileSuccess}
                </div>
              )}

              {profileError && (
                <div className="rounded-[16px] border border-red-200 bg-red-50 p-3.5 text-xs text-red-800 font-medium">
                  {profileError}
                </div>
              )}

              <div className="pt-2 flex justify-end">
                <Button
                  type="submit"
                  variant="primary"
                  isLoading={isUpdatingProfile}
                >
                  Save Profile
                </Button>
              </div>
            </form>
          </section>

          {/* Notification Preferences */}
          <section className="rounded-[24px] bg-(--surface) p-6 sm:p-8 border-0 shadow-none">
            <h2 className="text-lg font-bold text-(--ink) mb-1">
              Notification Preferences
            </h2>
            <p className="text-xs text-(--ink-soft) mb-4">
              Choose how you want to be notified about bookings and account activity.
            </p>

            {/* Critical alert reminder requirement */}
            <div className="rounded-[16px] bg-(--brand-tint) p-4 text-xs text-(--brand) font-semibold mb-5 flex items-start gap-2.5">
              <Info className="h-4 w-4 shrink-0 text-(--brand) mt-0.5" />
              <span>Alerts about your bookings are always sent for critical events.</span>
            </div>

            <form onSubmit={handlePreferencesSubmit} className="space-y-4">
              <label className="flex items-start gap-3.5 rounded-[16px] bg-white p-4 shadow-2xs cursor-pointer hover:bg-(--surface)/50 transition-colors">
                <Checkbox
                  checked={inApp}
                  onChange={(e) => setInApp(e.target.checked)}
                  className="mt-0.5"
                />
                <div className="text-sm">
                  <span className="font-bold text-(--ink)">In-App Notifications</span>
                  <p className="text-xs text-(--ink-soft) mt-0.5">
                    Display notification badges and alerts inside Trip Wheels.
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-3.5 rounded-[16px] bg-white p-4 shadow-2xs cursor-pointer hover:bg-(--surface)/50 transition-colors">
                <Checkbox
                  checked={emailPref}
                  onChange={(e) => setEmailPref(e.target.checked)}
                  className="mt-0.5"
                />
                <div className="text-sm">
                  <span className="font-bold text-(--ink)">Email Notifications</span>
                  <p className="text-xs text-(--ink-soft) mt-0.5">
                    Receive confirmation receipts, owner response alerts, and reminders via email.
                  </p>
                </div>
              </label>

              {/* Push Notifications with real device subscription wiring */}
              <div className="rounded-[16px] bg-white p-4 shadow-2xs space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5">
                    <Checkbox
                      checked={pushStatus === "on"}
                      disabled={isPushToggling || pushStatus === "blocked" || pushStatus === "not_supported"}
                      onChange={handlePushToggle}
                      className="mt-0.5"
                      id="push-toggle"
                    />
                    <label htmlFor="push-toggle" className="text-sm cursor-pointer">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-(--ink)">Push Notifications</span>
                        <Badge
                          tone={
                            pushStatus === "on"
                              ? "positive"
                              : pushStatus === "blocked"
                              ? "negative"
                              : "neutral"
                          }
                        >
                          {pushStatus === "on"
                            ? "On"
                            : pushStatus === "blocked"
                            ? "Blocked"
                            : pushStatus === "not_supported"
                            ? "Not supported"
                            : "Off"}
                        </Badge>
                      </div>
                      <p className="text-xs text-(--ink-soft) mt-0.5">
                        We will tell you when the owner accepts, and about changes to your trip.
                      </p>
                    </label>
                  </div>

                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handlePushToggle}
                    isLoading={isPushToggling}
                    disabled={pushStatus === "blocked" || pushStatus === "not_supported"}
                  >
                    {pushStatus === "on" ? "Turn off" : "Turn on"}
                  </Button>
                </div>

                {pushMessage && (
                  <p
                    className={`text-xs p-3 rounded-[12px] border ${
                      pushStatus === "blocked"
                        ? "border-red-200 bg-red-50 text-red-800"
                        : "border-(--line) bg-(--surface) text-(--ink)"
                    }`}
                  >
                    {pushMessage}
                  </p>
                )}
              </div>

              {prefsSuccess && (
                <div className="rounded-[16px] border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800 font-medium">
                  {prefsSuccess}
                </div>
              )}

              <div className="pt-2 flex justify-end">
                <Button
                  type="submit"
                  variant="primary"
                  isLoading={isUpdatingPrefs}
                >
                  Save Preferences
                </Button>
              </div>
            </form>
          </section>

          {/* Change Password */}
          <section className="rounded-[24px] bg-(--surface) p-6 sm:p-8 border-0 shadow-none">
            <h2 className="text-lg font-bold text-(--ink) mb-1">
              Change Password
            </h2>
            {user.hasPassword === false ? (
              <p className="text-xs text-(--ink-soft) mt-2">
                You signed in with Google. To add a password, use{" "}
                <Link
                  href="/forgot-password"
                  className="font-bold text-(--brand) hover:text-(--brand-dark) underline underline-offset-2"
                >
                  Reset password
                </Link>
                .
              </p>
            ) : (
              <>
                <p className="text-xs text-(--ink-soft) mb-4">
                  Keep your account secure by choosing a strong password.
                </p>

                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                  <Field label="Current Password" htmlFor="current-pw" required>
                    <Input
                      id="current-pw"
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      required
                      disabled={isChangingPassword}
                    />
                  </Field>

                  <Field label="New Password" htmlFor="new-pw" required>
                    <Input
                      id="new-pw"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      disabled={isChangingPassword}
                    />
                    <span className="text-[11px] text-(--ink-soft) mt-1 block">
                      At least 8 characters with at least one letter and one number.
                    </span>
                  </Field>

                  {passwordSuccess && (
                    <div className="rounded-[16px] border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800 font-medium">
                      {passwordSuccess}
                    </div>
                  )}

                  {passwordError && (
                    <div className="rounded-[16px] border border-red-200 bg-red-50 p-3.5 text-xs text-red-800 font-medium">
                      {passwordError}
                    </div>
                  )}

                  <div className="pt-2 flex justify-end">
                    <Button
                      type="submit"
                      variant="primary"
                      isLoading={isChangingPassword}
                    >
                      Update Password
                    </Button>
                  </div>
                </form>
              </>
            )}
          </section>

          {/* Sign Out */}
          <section className="rounded-[24px] bg-(--surface) p-6 sm:p-8 border-0 shadow-none flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-(--ink)">
                Sign Out
              </h2>
              <p className="mt-0.5 text-xs text-(--ink-soft)">
                End your active session on this browser.
              </p>
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => logout()}
              isLoading={isLoggingOut}
            >
              <LogOut className="mr-1.5 h-4 w-4" />
              Sign out of account
            </Button>
          </section>
        </div>
      </Container>
    </div>
  );
}

export default function ProfilePage() {
  const { user, refreshUser, logout, isLoggingOut, isLoading } = useAuth();

  if (isLoading || !user) {
    return (
      <div className="py-8 sm:py-12">
        <Container size="default">
          <Skeleton className="h-8 w-48 mb-6 rounded-[12px]" />
          <Skeleton className="h-64 w-full max-w-2xl rounded-[24px]" />
        </Container>
      </div>
    );
  }

  return (
    <ProfileContent
      key={user._id}
      user={user}
      refreshUser={refreshUser}
      logout={logout}
      isLoggingOut={isLoggingOut}
    />
  );
}
