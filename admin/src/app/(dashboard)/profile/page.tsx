"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import BreadcrumbComp from "@/layouts/full/shared/breadcrumb/BreadcrumbComp";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { FileUpload } from "@/components/shared/file-upload";
import { subscribeToPush, unsubscribeFromPush } from "@/lib/push";
import { useAuth } from "@/hooks/use-auth";
import {
  changePassword,
  updateNotificationPreferences,
  updateUserProfile,
  uploadAvatar,
} from "@/lib/api/auth";

export default function ProfilePage() {
  const { user, hasPassword, logout, isLoggingOut, refetchUser } = useAuth();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const [inApp, setInApp] = useState(true);
  const [emailPref, setEmailPref] = useState(true);
  const [pushPref, setPushPref] = useState(false);

  useEffect(() => {
    if (!user) return;
    setFullName(user.fullName ?? "");
    setPhone(user.phone ?? "");
    if (user.notificationPreferences) {
      setInApp(user.notificationPreferences.inApp ?? true);
      setEmailPref(user.notificationPreferences.email ?? true);
      setPushPref(user.notificationPreferences.push ?? false);
    }
  }, [user]);

  const ownerType =
    user?.role === "agent"
      ? "Agent"
      : user?.role === "individual"
        ? "Individual"
        : "";

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateUserProfile({
        fullName: fullName.trim(),
        phone: phone.trim(),
      });
      await refetchUser();
      toast.success("Profile updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUploadAvatar = async () => {
    if (!avatarFile) return;
    setSavingProfile(true);
    try {
      const fd = new FormData();
      fd.append("avatar", avatarFile);
      await uploadAvatar(fd);
      setAvatarFile(null);
      await refetchUser();
      toast.success("Photo updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not upload photo.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPassword(true);
    try {
      await changePassword({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      toast.success("Password updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not change password.");
    } finally {
      setSavingPassword(false);
    }
  };

  const handlePrefChange = async (
    key: "inApp" | "email" | "push",
    value: boolean
  ) => {
    if (key === "inApp") setInApp(value);
    if (key === "email") setEmailPref(value);
    if (key === "push") setPushPref(value);
    try {
      if (key === "push") {
        if (value) {
          await subscribeToPush();
        } else {
          await unsubscribeFromPush();
        }
      }
      await updateNotificationPreferences({ [key]: value });
      await refetchUser();
      toast.success("Preferences saved.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save preferences.");
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <BreadcrumbComp title="Your profile" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <Card className="border border-border bg-card">
          <CardHeader className="border-b border-border min-h-[56px] py-3 flex flex-row items-center justify-between">
            <CardTitle className="text-base">Your profile</CardTitle>
            <Button
              variant="outline"
              size="sm"
              disabled={isLoggingOut}
              onClick={() => logout().catch(() => {})}
            >
              Sign out
            </Button>
          </CardHeader>

          <CardContent className="p-5 flex flex-col gap-3.5">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                {user?.avatar?.url && (
                  <AvatarImage src={user.avatar.url} alt={user.fullName} />
                )}
                <AvatarFallback>
                  {(user?.fullName?.[0] ?? "T").toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col gap-2">
                <FileUpload
                  kind="photo"
                  value={avatarFile}
                  onChange={setAvatarFile}
                />
                {avatarFile && (
                  <Button
                    type="button"
                    size="sm"
                    disabled={savingProfile}
                    onClick={handleUploadAvatar}
                  >
                    Change photo
                  </Button>
                )}
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="prof-name">Full name</Label>
                <Input
                  id="prof-name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="prof-phone">Mobile number</Label>
                <Input
                  id="prof-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="prof-email">Email</Label>
                <Input id="prof-email" value={user?.email ?? ""} disabled />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="prof-role">Owner type</Label>
                <Input id="prof-role" value={ownerType} disabled />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" disabled={savingProfile}>
                  {savingProfile ? "Saving..." : "Save changes"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  nativeButton={false}
                  render={<Link href="/verification/profile" />}
                >
                  Edit business details
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-5">
          <Card className="border border-border bg-card">
            <CardHeader className="border-b border-border min-h-[56px] py-3 flex flex-row items-center">
              <CardTitle className="text-base">Change password</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {!hasPassword ? (
                <Alert>
                  <AlertDescription className="flex flex-col gap-2">
                    <span>
                      You signed in with Google. To add a password, use Reset password.
                    </span>
                    <Link
                      href="/forgot-password"
                      className="text-primary font-medium hover:underline"
                    >
                      Reset password
                    </Link>
                  </AlertDescription>
                </Alert>
              ) : (
                <form onSubmit={handleChangePassword} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="cur-pwd">Current password</Label>
                    <Input
                      id="cur-pwd"
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="new-pwd">New password</Label>
                    <Input
                      id="new-pwd"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Button type="submit" disabled={savingPassword}>
                      {savingPassword ? "Updating..." : "Change password"}
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>

          <Card className="border border-border bg-card">
            <CardHeader className="border-b border-border min-h-[56px] py-3 flex flex-row items-center">
              <CardTitle className="text-base">Notification preferences</CardTitle>
            </CardHeader>
            <CardContent className="p-5 flex flex-col gap-3">
              <p className="text-xs text-muted-foreground">
                Alerts about new requests and vehicle confirmations are always sent.
              </p>

              <div className="flex items-center justify-between">
                <Label htmlFor="pref-inapp">In-app</Label>
                <Switch
                  id="pref-inapp"
                  checked={inApp}
                  onCheckedChange={(v) => handlePrefChange("inApp", v)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="pref-email">Email</Label>
                <Switch
                  id="pref-email"
                  checked={emailPref}
                  onCheckedChange={(v) => handlePrefChange("email", v)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="pref-push">Push</Label>
                <Switch
                  id="pref-push"
                  checked={pushPref}
                  onCheckedChange={(v) => handlePrefChange("push", v)}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
