"use client";

import { useCallback, useEffect, useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDate } from "@/lib/format";

type ProfileUser = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
};

function initials(name: string, email: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
  }
  if (parts.length === 1 && parts[0].length > 0) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return email.slice(0, 2).toUpperCase();
}

export function ProfilePageClient() {
  const [user, setUser] = useState<ProfileUser | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [profileSubmitting, setProfileSubmitting] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileFieldErrors, setProfileFieldErrors] = useState<Record<string, string[]>>({});

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordFieldErrors, setPasswordFieldErrors] = useState<Record<string, string[]>>({});

  const loadProfile = useCallback(async () => {
    setLoadingProfile(true);
    setLoadError(null);
    try {
      const res = await fetch("/api/profile");
      const json = (await res.json()) as ProfileUser & { message?: string };
      if (!res.ok) {
        setLoadError(json.message ?? "Could not load profile");
        setUser(null);
        return;
      }
      setUser({
        id: json.id,
        name: json.name,
        email: json.email,
        createdAt: json.createdAt,
        updatedAt: json.updatedAt,
      });
      setName(json.name);
      setEmail(json.email);
    } catch {
      setLoadError("Could not load profile");
      setUser(null);
    } finally {
      setLoadingProfile(false);
    }
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  async function handleProfileSave(e: React.FormEvent) {
    e.preventDefault();
    setProfileSubmitting(true);
    setProfileSuccess(null);
    setProfileError(null);
    setProfileFieldErrors({});
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim() }),
      });
      const json = (await res.json()) as ProfileUser & {
        message?: string;
        issues?: { fieldErrors?: Record<string, string[]> };
      };
      if (!res.ok) {
        if (json.issues?.fieldErrors) setProfileFieldErrors(json.issues.fieldErrors);
        setProfileError(json.message ?? "Could not save profile");
        return;
      }
      setUser({
        id: json.id,
        name: json.name,
        email: json.email,
        createdAt: json.createdAt,
        updatedAt: json.updatedAt,
      });
      setName(json.name);
      setEmail(json.email);
      setProfileSuccess("Profile updated successfully.");
    } catch {
      setProfileError("Could not save profile");
    } finally {
      setProfileSubmitting(false);
    }
  }

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPasswordSubmitting(true);
    setPasswordSuccess(null);
    setPasswordError(null);
    setPasswordFieldErrors({});
    try {
      const res = await fetch("/api/profile/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      const json = (await res.json()) as { message?: string; issues?: { fieldErrors?: Record<string, string[]> } };
      if (!res.ok) {
        if (json.issues?.fieldErrors) setPasswordFieldErrors(json.issues.fieldErrors);
        setPasswordError(json.message ?? "Could not update password");
        return;
      }
      setPasswordSuccess(json.message ?? "Password updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setPasswordError("Could not update password");
    } finally {
      setPasswordSubmitting(false);
    }
  }

  if (loadingProfile) {
    return (
      <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
        Loading your profile…
      </div>
    );
  }

  if (loadError || !user) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
      >
        {loadError ?? "Unable to load profile."}
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Avatar className="size-16 border border-border">
          <AvatarFallback className="text-lg font-semibold">{initials(user.name, user.email)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1 space-y-1">
          <p className="font-heading text-lg font-semibold tracking-tight">{user.name}</p>
          <p className="truncate text-sm text-muted-foreground">{user.email}</p>
          <p className="text-xs text-muted-foreground">
            Member since {formatDate(user.createdAt)}
          </p>
        </div>
      </div>

      <Card className="border-border/80 shadow-sm">
        <CardHeader>
          <CardTitle>Account details</CardTitle>
          <CardDescription>Update the name and email shown on your account.</CardDescription>
        </CardHeader>
        <form onSubmit={handleProfileSave}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="profile-name">Name</Label>
              <Input
                id="profile-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="max-w-md"
                autoComplete="name"
                disabled={profileSubmitting}
              />
              {profileFieldErrors.name?.[0] ? (
                <p className="text-sm text-destructive">{profileFieldErrors.name[0]}</p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="profile-email">Email</Label>
              <Input
                id="profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="max-w-md"
                autoComplete="email"
                disabled={profileSubmitting}
              />
              {profileFieldErrors.email?.[0] ? (
                <p className="text-sm text-destructive">{profileFieldErrors.email[0]}</p>
              ) : null}
            </div>
            {profileSuccess ? (
              <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400" role="status">
                {profileSuccess}
              </p>
            ) : null}
            {profileError ? (
              <p className="text-sm text-destructive" role="alert">
                {profileError}
              </p>
            ) : null}
          </CardContent>
          <CardFooter className="mt-4">
            <Button type="submit" disabled={profileSubmitting}>
              {profileSubmitting ? "Saving…" : "Save changes"}
            </Button>
          </CardFooter>
        </form>
      </Card>

      <Card className="border-border/80 shadow-sm">
        <CardHeader>
          <CardTitle>Security</CardTitle>
          <CardDescription>Change your password. You must enter your current password.</CardDescription>
        </CardHeader>
        <form onSubmit={handlePasswordSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="current-password">Current password</Label>
              <Input
                id="current-password"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="max-w-md"
                autoComplete="current-password"
                disabled={passwordSubmitting}
              />
              {passwordFieldErrors.currentPassword?.[0] ? (
                <p className="text-sm text-destructive">{passwordFieldErrors.currentPassword[0]}</p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">New password</Label>
              <Input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="max-w-md"
                autoComplete="new-password"
                disabled={passwordSubmitting}
              />
              {passwordFieldErrors.newPassword?.[0] ? (
                <p className="text-sm text-destructive">{passwordFieldErrors.newPassword[0]}</p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm new password</Label>
              <Input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="max-w-md"
                autoComplete="new-password"
                disabled={passwordSubmitting}
              />
              {passwordFieldErrors.confirmPassword?.[0] ? (
                <p className="text-sm text-destructive">{passwordFieldErrors.confirmPassword[0]}</p>
              ) : null}
            </div>
            {passwordSuccess ? (
              <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400" role="status">
                {passwordSuccess}
              </p>
            ) : null}
            {passwordError ? (
              <p className="text-sm text-destructive" role="alert">
                {passwordError}
              </p>
            ) : null}
          </CardContent>
          <CardFooter className="mt-4">
            <Button type="submit" disabled={passwordSubmitting}>
              {passwordSubmitting ? "Updating…" : "Update password"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
