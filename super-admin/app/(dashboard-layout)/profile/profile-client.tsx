"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, CheckCircle2, LogOut, Upload } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DetailCard, DetailRow, LoadingCard } from "@/components/common/detail-helpers";
import { ROLE_LABELS } from "@/lib/constants";
import { formatDateTime, formatPhone, getInitials } from "@/lib/format";
import { getAuthErrorMessage } from "@/lib/auth-redirect";

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const ALLOWED_AVATAR_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(100, "Full name must not exceed 100 characters"),
  phone: z
    .string()
    .trim()
    .min(10, "Phone number must be at least 10 digits")
    .max(15, "Phone number must not exceed 15 digits"),
});

type ProfileValues = z.infer<typeof profileSchema>;

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .regex(
        /^(?=.*[A-Za-z])(?=.*\d).{8,}$/,
        "Password must be at least 8 characters and include a letter and a number"
      ),
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type PasswordValues = z.infer<typeof passwordSchema>;

export function ProfileClient() {
  const {
    user,
    isLoading,
    updateProfile,
    isUpdatingProfile,
    uploadAvatar,
    isUploadingAvatar,
    changePassword,
    isChangingPassword,
    logout,
    isLoggingOut,
  } = useAuth();

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const [avatarPreview, setAvatarPreview] = React.useState<string | null>(null);
  const [avatarFile, setAvatarFile] = React.useState<File | null>(null);
  const [avatarError, setAvatarError] = React.useState<string | null>(null);
  const [avatarSuccess, setAvatarSuccess] = React.useState<string | null>(null);

  const [profileError, setProfileError] = React.useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = React.useState<string | null>(null);

  const [passwordError, setPasswordError] = React.useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = React.useState<string | null>(null);

  const profileForm = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    values: {
      fullName: user?.fullName || "",
      phone: user?.phone || "",
    },
  });

  const passwordForm = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  React.useEffect(() => {
    return () => {
      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  if (isLoading || !user) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold tracking-tight">Your profile</h1>
        <LoadingCard rows={5} />
      </div>
    );
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAvatarError(null);
    setAvatarSuccess(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_AVATAR_TYPES.has(file.type)) {
      setAvatarError("Choose a JPEG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setAvatarError("Image size must be 2 MB or less.");
      return;
    }

    if (avatarPreview) {
      URL.revokeObjectURL(avatarPreview);
    }
    setAvatarPreview(URL.createObjectURL(file));
    setAvatarFile(file);
  };

  const handleAvatarUpload = async () => {
    if (!avatarFile) return;
    setAvatarError(null);
    setAvatarSuccess(null);
    try {
      const formData = new FormData();
      formData.append("avatar", avatarFile);
      await uploadAvatar(formData);
      setAvatarFile(null);
      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview);
        setAvatarPreview(null);
      }
      setAvatarSuccess("Profile photo updated.");
    } catch (err: unknown) {
      setAvatarError(getAuthErrorMessage(err, "Unable to upload photo."));
    }
  };

  const onSaveProfile = async (values: ProfileValues) => {
    setProfileError(null);
    setProfileSuccess(null);
    try {
      await updateProfile(values);
      setProfileSuccess("Profile details updated.");
    } catch (err: unknown) {
      setProfileError(getAuthErrorMessage(err, "Unable to update profile."));
    }
  };

  const onChangePassword = async (values: PasswordValues) => {
    setPasswordError(null);
    setPasswordSuccess(null);
    try {
      await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      passwordForm.reset();
      setPasswordSuccess("Password changed successfully.");
    } catch (err: unknown) {
      setPasswordError(getAuthErrorMessage(err, "Unable to change password."));
    }
  };

  const initials = getInitials(user.fullName);
  const avatarSrc = avatarPreview || user.avatar?.url || undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Your profile</h1>
          <p className="text-sm text-muted-foreground">
            Manage your administrator account details and password.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => void logout()}
          isLoading={isLoggingOut}
          className="text-destructive hover:text-destructive cursor-pointer self-start"
        >
          <LogOut className="size-4 mr-2" />
          Sign out
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-5 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Profile photo</CardTitle>
              <CardDescription className="text-xs">
                JPEG, PNG, or WebP up to 2 MB.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  {avatarSrc && (
                    <AvatarImage src={avatarSrc} alt={user.fullName} />
                  )}
                  <AvatarFallback className="bg-primary text-primary-foreground text-lg font-semibold">
                    {initials}
                  </AvatarFallback>
                </Avatar>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploadingAvatar}
                    className="cursor-pointer"
                  >
                    <Upload className="size-3.5 mr-1.5" />
                    Choose photo
                  </Button>
                  {avatarFile && (
                    <Button
                      type="button"
                      size="sm"
                      isLoading={isUploadingAvatar}
                      onClick={handleAvatarUpload}
                      className="cursor-pointer"
                    >
                      Save photo
                    </Button>
                  )}
                </div>
              </div>

              {avatarError && (
                <Alert variant="destructive" className="py-2">
                  <AlertCircle className="size-4" />
                  <AlertDescription className="text-xs">
                    {avatarError}
                  </AlertDescription>
                </Alert>
              )}
              {avatarSuccess && (
                <Alert className="py-2">
                  <CheckCircle2 className="size-4" />
                  <AlertDescription className="text-xs">
                    {avatarSuccess}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          <DetailCard title="Account summary">
            <DetailRow label="Email" value={user.email} />
            <DetailRow label="Phone" value={formatPhone(user.phone)} />
            <DetailRow
              label="Role"
              value={ROLE_LABELS[user.role] || user.role}
            />
            {user.lastLoginAt && (
              <DetailRow
                label="Last sign in"
                value={formatDateTime(user.lastLoginAt)}
              />
            )}
          </DetailCard>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Personal details</CardTitle>
              <CardDescription className="text-xs">
                Update your display name or contact phone number.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={profileForm.handleSubmit(onSaveProfile)}
                className="space-y-4"
              >
                {profileError && (
                  <Alert variant="destructive" className="py-2">
                    <AlertCircle className="size-4" />
                    <AlertDescription className="text-xs">
                      {profileError}
                    </AlertDescription>
                  </Alert>
                )}
                {profileSuccess && (
                  <Alert className="py-2">
                    <CheckCircle2 className="size-4" />
                    <AlertDescription className="text-xs">
                      {profileSuccess}
                    </AlertDescription>
                  </Alert>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="fullName">Full name</Label>
                  <Input
                    id="fullName"
                    disabled={isUpdatingProfile}
                    {...profileForm.register("fullName")}
                  />
                  {profileForm.formState.errors.fullName && (
                    <p className="text-xs text-destructive">
                      {profileForm.formState.errors.fullName.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="phone">Phone number</Label>
                  <Input
                    id="phone"
                    disabled={isUpdatingProfile}
                    {...profileForm.register("phone")}
                  />
                  {profileForm.formState.errors.phone && (
                    <p className="text-xs text-destructive">
                      {profileForm.formState.errors.phone.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  isLoading={isUpdatingProfile}
                  className="cursor-pointer"
                >
                  Save changes
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Change password</CardTitle>
              <CardDescription className="text-xs">
                Enter your current password to set a new password.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={passwordForm.handleSubmit(onChangePassword)}
                className="space-y-4"
              >
                {passwordError && (
                  <Alert variant="destructive" className="py-2">
                    <AlertCircle className="size-4" />
                    <AlertDescription className="text-xs">
                      {passwordError}
                    </AlertDescription>
                  </Alert>
                )}
                {passwordSuccess && (
                  <Alert className="py-2">
                    <CheckCircle2 className="size-4" />
                    <AlertDescription className="text-xs">
                      {passwordSuccess}
                    </AlertDescription>
                  </Alert>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="currentPassword">Current password</Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    autoComplete="current-password"
                    disabled={isChangingPassword}
                    {...passwordForm.register("currentPassword")}
                  />
                  {passwordForm.formState.errors.currentPassword && (
                    <p className="text-xs text-destructive">
                      {passwordForm.formState.errors.currentPassword.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="changeNewPassword">New password</Label>
                  <Input
                    id="changeNewPassword"
                    type="password"
                    autoComplete="new-password"
                    disabled={isChangingPassword}
                    {...passwordForm.register("newPassword")}
                  />
                  {passwordForm.formState.errors.newPassword && (
                    <p className="text-xs text-destructive">
                      {passwordForm.formState.errors.newPassword.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="confirmPassword">Confirm new password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    disabled={isChangingPassword}
                    {...passwordForm.register("confirmPassword")}
                  />
                  {passwordForm.formState.errors.confirmPassword && (
                    <p className="text-xs text-destructive">
                      {passwordForm.formState.errors.confirmPassword.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  isLoading={isChangingPassword}
                  className="cursor-pointer"
                >
                  Update password
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
