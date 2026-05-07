import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const items = await prisma.invitation.findMany({
      orderBy: { createdAt: "desc" },
      include: { project: true },
    });
    return NextResponse.json(items);
  } catch (error) {
    console.error("[API] GET /api/invitations failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch invitations" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { projectId, email, role } = body;

    if (!projectId || !email) {
      return NextResponse.json(
        { error: "Project and email are required" },
        { status: 400 }
      );
    }

    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });
    if (!project) {
      return NextResponse.json(
        { error: "Project not found" },
        { status: 400 }
      );
    }

    const item = await prisma.invitation.create({
      data: {
        projectId,
        email: email.trim(),
        role: role || "assessee",
      },
    });
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    console.error("[API] POST /api/invitations failed:", error);
    return NextResponse.json(
      { error: "Failed to send invitation" },
      { status: 500 }
    );
  }
}
