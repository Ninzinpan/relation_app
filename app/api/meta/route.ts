import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";

export async function GET() {
  const db = readDb();
  return NextResponse.json({
    fieldDefinitions: db.fieldDefinitions,
    relationTypes: db.relationTypes,
  });
}
