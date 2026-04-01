"use client";

import { useEffect, useState } from "react";
import { Person, FieldDefinition } from "@/lib/types";
import PersonCard from "@/components/PersonCard";
import AddPersonModal from "@/components/AddPersonModal";

export default function Home() {
  const [persons, setPersons] = useState<Person[]>([]);
  const [search, setSearch] = useState("");
  const [showAddPerson, setShowAddPerson] = useState(false);
  const [fieldDefinitions, setFieldDefinitions] = useState<FieldDefinition[]>([]);

  useEffect(() => {
    fetch("/api/persons")
      .then((r) => r.json())
      .then(setPersons);
    fetch("/api/meta")
      .then((r) => r.json())
      .then((data) => setFieldDefinitions(data.fieldDefinitions));
  }, []);

  const handleDelete = async (id: string) => {
    await fetch(`/api/persons/${id}`, { method: "DELETE" });
    setPersons((prev) => prev.filter((p) => p.id !== id));
  };

  const filtered = persons.filter((p) => p.name.includes(search));

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">人間関係データベース</h1>
          <button
            className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
            onClick={() => setShowAddPerson(true)}
          >
            ＋ 新規作成
          </button>
        </div>

        <input
          type="text"
          placeholder="名前で検索..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full mb-6 px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
        />

        {filtered.length === 0 ? (
          <p className="text-center text-gray-400 mt-16">該当する人物がいません</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {filtered.map((person) => (
              <PersonCard key={person.id} person={person} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>

      {showAddPerson && (
        <AddPersonModal
          fieldDefinitions={fieldDefinitions}
          onClose={() => setShowAddPerson(false)}
        />
      )}
    </main>
  );
}
