import { notFound } from "next/navigation";
import { getPersonById, getAllPersons, readDb } from "@/lib/db";
import PersonDetail from "@/components/PersonDetail";

interface Props {
  params: { id: string };
}

export default function PersonPage({ params }: Props) {
  const person = getPersonById(params.id);
  if (!person) notFound();

  const allPersons = getAllPersons();
  const db = readDb();

  return (
    <main className="min-h-screen bg-gray-50">
      <PersonDetail
        person={person}
        allPersons={allPersons}
        fieldDefinitions={db.fieldDefinitions}
        relationTypes={db.relationTypes}
      />
    </main>
  );
}
