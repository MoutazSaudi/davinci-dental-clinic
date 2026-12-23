import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { hasPermission, requireAdminApi } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (auth instanceof NextResponse) return auth;

  const canReadMessages = hasPermission(auth.user, "MESSAGES");
  const canReadAppointments = hasPermission(auth.user, "APPOINTMENTS");
  if (!canReadMessages && !canReadAppointments) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const now = new Date();
  const url = new URL(request.url);
  const cursorValue = url.searchParams.get("since");
  let since: Date | null = null;

  if (cursorValue !== null) {
    const parsed = new Date(cursorValue);
    if (
      cursorValue.length > 40 ||
      Number.isNaN(parsed.getTime()) ||
      parsed.getTime() > now.getTime()
    ) {
      return NextResponse.json({ error: "invalid_cursor" }, { status: 400 });
    }

    since = parsed;
  }

  const [messages, appointments] = await Promise.all([
    canReadMessages
      ? Promise.all([
          prisma.contactMessage.count({ where: { status: "NEW" } }),
          since
            ? prisma.contactMessage.count({
                where: { createdAt: { gt: since, lte: now } },
              })
            : Promise.resolve(0),
          prisma.contactMessage.count(),
        ]).then(([unreadCount, arrivals, arrivalCount]) => ({
          unreadCount,
          arrivals,
          arrivalCount,
        }))
      : Promise.resolve(null),
    canReadAppointments
      ? Promise.all([
          prisma.appointment.count({ where: { status: "PENDING" } }),
          since
            ? prisma.appointment.count({
                where: {
                  createdAt: { gt: since, lte: now },
                  events: { some: { action: "REQUESTED" } },
                },
              })
            : Promise.resolve(0),
          prisma.appointment.count({
            where: { events: { some: { action: "REQUESTED" } } },
          }),
        ]).then(([unreadCount, arrivals, arrivalCount]) => ({
          unreadCount,
          arrivals,
          arrivalCount,
        }))
      : Promise.resolve(null),
  ]);

  return NextResponse.json(
    {
      checkedAt: now.toISOString(),
      ...(messages ? { messages } : {}),
      ...(appointments ? { appointments } : {}),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
