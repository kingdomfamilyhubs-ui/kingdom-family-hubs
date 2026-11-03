
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { FieldValue } from "firebase-admin/firestore";

import { adminDb } from "@/lib/firebase/admin";
import { verifyUser } from "@/lib/auth/verify-user";
import { requirePermission } from "@/lib/permissions/ministry";

const memberSchema = z.object({
  churchId: z.string().min(1),
  firstName: z.string().min(2).max(80),
  lastName: z.string().min(2).max(80),
  email: z.string().email().optional(),
  phone: z.string().max(30).optional(),
  groupIds: z.array(z.string()).default([]),
});

const validMinistries = ["adult", "youth", "kids"];

export async function POST(
  request: NextRequest,
  context: {
    params: Promise<{ ministry: string }>;
  }
) {
  try {
    const user = await verifyUser(request);
    const { ministry } = await context.params;

    if (!validMinistries.includes(ministry)) {
      return NextResponse.json(
        { error: "Invalid ministry" },
        { status: 400 }
      );
    }

    if (ministry === "kids") {
      return NextResponse.json(
        {
          error:
            "Use the dedicated child registration workflow.",
        },
        { status: 400 }
      );
    }

    const body = memberSchema.parse(
      await request.json()
    );

    // Verify permission for this specific church and ministry
    await requirePermission({
      uid: user.uid,
      churchId: body.churchId,
      ministryId: ministry as "adult" | "youth",
      permission: "members.create",
    });

    const memberRef = adminDb
      .collection(
        `churches/${body.churchId}/ministries/${ministry}/members`
      )
      .doc();

    const member = {
      id: memberRef.id,
      churchId: body.churchId,
      ministryId: ministry,
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email ?? null,
      phone: body.phone ?? null,
      groupIds: body.groupIds,
      membershipStatus: "active",
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      createdBy: user.uid,
    };

    await memberRef.set(member);

    return NextResponse.json(
      {
        success: true,
        memberId: memberRef.id,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid member information" },
        { status: 400 }
      );
    }

    const message =
      error instanceof Error ? error.message : "";

    const status =
      message === "UNAUTHORIZED" ? 401 :
      message === "FORBIDDEN" ? 403 : 500;

    return NextResponse.json(
      {
        error:
          status === 500
            ? "Unable to register member"
            : message,
      },
      { status }
    );
  }
}
