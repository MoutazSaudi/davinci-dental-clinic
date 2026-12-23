export const dynamic = "force-dynamic";
export const revalidate = 0;

import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import {
  requirePermissionApi,
  createPasswordRecord,
  ALL_PERMISSIONS,
  type AdminPermission,
} from "@/lib/auth";

/* ─────────── Validation schemas ─────────── */
/* Error messages are i18n KEYS (prefixed with "error").           */
/* The client form translates them via t.accounts[errorKey].       */

const permissionSchema = z.enum([
  "OVERVIEW",
  "APPOINTMENTS",
  "APPOINTMENTS_VIEW_ALL", "APPOINTMENTS_CREATE", "APPOINTMENTS_UPDATE_OWN",
  "APPOINTMENTS_UPDATE_ANY", "APPOINTMENTS_ASSIGN", "APPOINTMENTS_CANCEL",
  "APPOINTMENTS_STATUS", "APPOINTMENTS_CONTACT", "APPOINTMENTS_REMIND",
  "MESSAGES",
  "DOCTORS",
  "GALLERY",
  "FAQ",
  "SERVICES",
  "CLINIC_SETTINGS",
  "ACCOUNTS",
  "VIDEOS",
  "BLOGS",
]);

const createSchema = z.object({
  doctorId: z.string().min(1).max(100).nullable().optional(),
  username: z
    .string()
    .trim()
    .min(3, "errorUsernameMin")
    .max(50, "errorUsernameMax")
    .regex(/^[a-z0-9_-]+$/i, "errorUsernameFormat")
    .refine((v) => !v.includes("@"), "errorUsernameEmail"),
  name: z
    .string()
    .trim()
    .max(100, "errorNameMax")
    .optional()
    .or(z.literal("")),
  password: z
    .string()
    .min(8, "errorPasswordLength")
    .max(200, "errorPasswordMax"),
  role: z.enum(["ADMIN", "EDITOR"]),
  permissions: z.array(permissionSchema).default([]),
});

const updateSchema = z.object({
  doctorId: z.string().min(1).max(100).nullable().optional(),
  name: z
    .string()
    .trim()
    .max(100, "errorNameMax")
    .optional()
    .or(z.literal("")),
  role: z.enum(["ADMIN", "EDITOR"]).optional(),
  permissions: z.array(permissionSchema).optional(),
  isActive: z.boolean().optional(),
  newPassword: z
    .string()
    .min(8, "errorPasswordLength")
    .max(200, "errorPasswordMax")
    .optional(),
});

type Row = {
  id: string;
  username: string;
  name: string | null;
  doctorId: string | null;
  role: string;
  permissions: string[];
  isActive: boolean;
  mustChangePassword: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
};

function serialize(u: Row) {
  return {
    id: u.id,
    username: u.username,
    name: u.name,
    doctorId: u.doctorId,
    role: u.role,
    permissions: u.permissions,
    isActive: u.isActive,
    mustChangePassword: u.mustChangePassword,
    lastLoginAt: u.lastLoginAt?.toISOString() ?? null,
    createdAt: u.createdAt.toISOString(),
  };
}

/* ─────────── GET: list all accounts ─────────── */

export async function GET() {
  const auth = await requirePermissionApi("ACCOUNTS");
  if (auth instanceof NextResponse) return auth;

  const users = await prisma.adminUser.findMany({
    orderBy: [{ role: "asc" }, { createdAt: "asc" }],
  });

  return NextResponse.json(users.map(serialize));
}

/* ─────────── POST: create a new account ─────────── */

export async function POST(req: Request) {
  const auth = await requirePermissionApi("ACCOUNTS");
  if (auth instanceof NextResponse) return auth;

  try {
    const body = await req.json();
    const payload = createSchema.parse(body);
    const isAdmin = auth.user.role === "ADMIN";
    if (
      !isAdmin &&
      (payload.role !== "EDITOR" ||
        payload.permissions.some(
          (permission) => !auth.user.permissions.includes(permission)
        ))
    ) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }
    const username = payload.username.toLowerCase();
    if (payload.doctorId && !await prisma.doctor.findUnique({ where: { id: payload.doctorId } })) return NextResponse.json({ error: "invalidDoctor" }, { status: 400 });

    // Business rule: Editor must have at least one permission
    if (payload.role === "EDITOR" && payload.permissions.length === 0) {
      return NextResponse.json(
        {
          error: "invalid_input",
          details: { permissions: ["errorPermissionRequired"] },
        },
        { status: 400 }
      );
    }

    const existing = await prisma.adminUser.findUnique({ where: { username } });
    if (existing) {
      return NextResponse.json(
        { error: "username_taken" },
        { status: 409 }
      );
    }

    const effectivePermissions: AdminPermission[] =
      payload.role === "ADMIN"
        ? ALL_PERMISSIONS
        : (payload.permissions as AdminPermission[]);

    const user = await prisma.adminUser.create({
      data: {
        username,
        doctorId: payload.doctorId,
        name: payload.name || null,
        passwordHash: createPasswordRecord(payload.password),
        role: payload.role,
        permissions: effectivePermissions,
        isActive: true,
        mustChangePassword: true,
        createdById: auth.user.id,
      },
    });

    return NextResponse.json(serialize(user), { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "invalid_input", details: error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Unable to create account" },
      { status: 500 }
    );
  }
}

/* ─────────── PATCH: update an account ─────────── */

export async function PATCH(req: Request) {
  const auth = await requirePermissionApi("ACCOUNTS");
  if (auth instanceof NextResponse) return auth;

  const id = new URL(req.url).searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  try {
    const body = await req.json();
    const payload = updateSchema.parse(body);

    const target = await prisma.adminUser.findUnique({ where: { id } });
    if (!target) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    const isSelf = target.id === auth.user.id;
    const isAdmin = auth.user.role === "ADMIN";

    if (
      !isAdmin &&
      (target.role === "ADMIN" ||
        payload.role === "ADMIN" ||
        payload.permissions?.some(
          (permission) => !auth.user.permissions.includes(permission)
        ) ||
        (payload.newPassword !== undefined &&
          !isSelf &&
          target.permissions.some(
            (permission) =>
              !auth.user.permissions.includes(permission as AdminPermission)
          )) ||
        (isSelf &&
          (payload.role !== undefined ||
            payload.permissions !== undefined ||
            payload.doctorId !== undefined ||
            payload.isActive !== undefined ||
            payload.newPassword !== undefined)))
    ) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }

    if (isSelf && payload.role === "EDITOR") {
      return NextResponse.json(
        { error: "cannot_demote_self" },
        { status: 400 }
      );
    }

    if (isSelf && payload.isActive === false) {
      return NextResponse.json(
        { error: "cannot_deactivate_self" },
        { status: 400 }
      );
    }

    if (
      target.role === "ADMIN" &&
      (payload.role === "EDITOR" || payload.isActive === false)
    ) {
      const otherActiveAdmins = await prisma.adminUser.count({
        where: {
          role: "ADMIN",
          isActive: true,
          id: { not: target.id },
        },
      });
      if (otherActiveAdmins === 0) {
        return NextResponse.json(
          { error: "last_admin_protected" },
          { status: 400 }
        );
      }
    }

    // Business rule: an Editor cannot be left with zero permissions
    // (only enforced when permissions are explicitly being updated)
    const effectiveRole = payload.role ?? target.role;
    const hasUnmanageablePermissions =
      !isAdmin &&
      target.permissions.some(
        (permission) =>
          !auth.user.permissions.includes(permission as AdminPermission)
      );
    if (
      effectiveRole === "EDITOR" &&
      payload.permissions !== undefined &&
      payload.permissions.length === 0 &&
      !hasUnmanageablePermissions
    ) {
      return NextResponse.json(
        {
          error: "invalid_input",
          details: { permissions: ["errorPermissionRequired"] },
        },
        { status: 400 }
      );
    }

    if (payload.doctorId && !await prisma.doctor.findUnique({ where: { id: payload.doctorId } })) return NextResponse.json({ error: "invalidDoctor" }, { status: 400 });
    const data: Record<string, unknown> = {};
    if (payload.doctorId !== undefined) data.doctorId = payload.doctorId;
    if (payload.name !== undefined) data.name = payload.name || null;
    if (payload.role !== undefined) data.role = payload.role;
    if (payload.isActive !== undefined) data.isActive = payload.isActive;
    if (payload.permissions !== undefined) {
      if (effectiveRole === "ADMIN") {
        data.permissions = ALL_PERMISSIONS;
      } else if (isAdmin) {
        data.permissions = payload.permissions as AdminPermission[];
      } else {
        const manageable = new Set(auth.user.permissions);
        const preserved = (target.permissions as AdminPermission[]).filter(
          (permission) => !manageable.has(permission)
        );
        data.permissions = Array.from(
          new Set([...preserved, ...payload.permissions])
        );
      }
    }
    if (payload.newPassword) {
      data.passwordHash = createPasswordRecord(payload.newPassword);
      data.mustChangePassword = true;
    }

    const updated = await prisma.adminUser.update({ where: { id }, data });
    return NextResponse.json(serialize(updated));
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "invalid_input", details: error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Unable to update account" },
      { status: 500 }
    );
  }
}

/* ─────────── DELETE: remove an account ─────────── */

export async function DELETE(req: Request) {
  const auth = await requirePermissionApi("ACCOUNTS");
  if (auth instanceof NextResponse) return auth;

  const id = new URL(req.url).searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  if (id === auth.user.id) {
    return NextResponse.json(
      { error: "cannot_delete_self" },
      { status: 400 }
    );
  }

  const target = await prisma.adminUser.findUnique({ where: { id } });
  if (!target) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  if (auth.user.role !== "ADMIN" && target.role === "ADMIN") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  if (target.role === "ADMIN") {
    const otherActiveAdmins = await prisma.adminUser.count({
      where: {
        role: "ADMIN",
        isActive: true,
        id: { not: target.id },
      },
    });
    if (otherActiveAdmins === 0) {
      return NextResponse.json(
        { error: "last_admin_protected" },
        { status: 400 }
      );
    }
  }

  await prisma.adminUser.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}