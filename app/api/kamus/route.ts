import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const items = await prisma.kamus.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(items);
  } catch (error) {
    console.error("[API] GET /api/kamus failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch kamus" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, template } = body;

    if (!name || !template) {
      return NextResponse.json(
        { error: "Name and template are required" },
        { status: 400 }
      );
    }

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Name must be at least 2 characters" },
        { status: 400 }
      );
    }

    if (template.length < 2) {
      return NextResponse.json(
        { error: "Template must be at least 2 characters" },
        { status: 400 }
      );
    }

    const item = await prisma.kamus.create({
      data: { name, template },
    });
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    console.error("[API] POST /api/kamus failed:", error);
    return NextResponse.json(
      { error: "Failed to create kamus" },
      { status: 500 }
    );
  }
}
