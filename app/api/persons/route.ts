import { NextResponse } from "next/server";
import { getAllPersons, createPerson } from "@/lib/db";
import { Person } from "@/lib/types";
import { randomUUID } from "crypto";

export async function GET() {
  const persons = getAllPersons();
  return NextResponse.json(persons);
}

export async function POST(request: Request) {
  const body = await request.json();
  const now = new Date().toISOString();
  const person: Person = {
    id: randomUUID(),
    name: body.name ?? "",
    photo: body.photo ?? null,
    birthYear: body.birthYear ?? null,
    occupation: body.occupation ?? null,
    description: body.description ?? null,
    customFields: body.customFields ?? [],
    relations: body.relations ?? [],
    createdAt: now,
  };
  const created = createPerson(person);
  return NextResponse.json(created, { status: 201 });
}
