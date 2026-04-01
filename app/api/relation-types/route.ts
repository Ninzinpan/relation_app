import { NextResponse } from "next/server";
import { addRelationType, readDb } from "@/lib/db";
import { RelationType } from "@/lib/types";

export async function POST(request: Request) {
  const body = await request.json();
  const label: string = body.label?.trim();
  if (!label) {
    return NextResponse.json({ error: "label is required" }, { status: 400 });
  }

  const db = readDb();
  const existing = db.relationTypes.find((rt) => rt.label === label);
  if (existing) {
    return NextResponse.json(existing, { status: 200 });
  }

  const newType: RelationType = {
    id: `rel_${Date.now()}`,
    label,
  };
  const created = addRelationType(newType);
  return NextResponse.json(created, { status: 201 });
}
