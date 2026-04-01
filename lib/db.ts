import fs from "fs";
import path from "path";
import { Database, Person, RelationType } from "./types";

const DB_PATH = path.join(process.cwd(), "data", "db.json");

export function readDb(): Database {
  const raw = fs.readFileSync(DB_PATH, "utf-8");
  return JSON.parse(raw) as Database;
}

export function writeDb(db: Database): void {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}

export function getAllPersons(): Person[] {
  return readDb().persons;
}

export function getPersonById(id: string): Person | undefined {
  return readDb().persons.find((p) => p.id === id);
}

export function createPerson(person: Person): Person {
  const db = readDb();
  db.persons.push(person);
  writeDb(db);
  return person;
}

export function updatePerson(id: string, patch: Partial<Person>): Person | null {
  const db = readDb();
  const index = db.persons.findIndex((p) => p.id === id);
  if (index === -1) return null;
  db.persons[index] = { ...db.persons[index], ...patch };
  writeDb(db);
  return db.persons[index];
}

export function deletePerson(id: string): boolean {
  const db = readDb();
  const index = db.persons.findIndex((p) => p.id === id);
  if (index === -1) return false;
  db.persons.splice(index, 1);
  writeDb(db);
  return true;
}

export function addRelationType(relationType: RelationType): RelationType {
  const db = readDb();
  db.relationTypes.push(relationType);
  writeDb(db);
  return relationType;
}
