"use client";

import Image from "next/image";
import Link from "next/link";
import { Person, FieldDefinition, RelationType } from "@/lib/types";
import RelationLink from "./RelationLink";

interface Props {
  person: Person;
  allPersons: Person[];
  fieldDefinitions: FieldDefinition[];
  relationTypes: RelationType[];
}

export default function PersonDetail({
  person,
  allPersons,
  fieldDefinitions,
  relationTypes,
}: Props) {
  const currentYear = new Date().getFullYear();
  const age =
    person.birthYear != null ? currentYear - person.birthYear : null;

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline mb-6"
      >
        ← 一覧に戻る
      </Link>

      {/* 概要セクション */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex gap-5 items-start">
          <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center flex-shrink-0">
            {person.photo ? (
              <Image
                src={`/api/uploads/${person.photo.replace("uploads/", "")}`}
                alt={person.name}
                width={96}
                height={96}
                className="object-cover w-full h-full"
              />
            ) : (
              <span className="text-gray-400 text-5xl">👤</span>
            )}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">{person.name}</h1>
            {person.occupation && (
              <p className="text-gray-500 mt-1">{person.occupation}</p>
            )}
            <div className="mt-3 space-y-1 text-sm text-gray-600">
              {person.birthYear != null && (
                <div className="flex gap-4">
                  <span className="text-gray-400 w-16">生年</span>
                  <span>{person.birthYear}年</span>
                </div>
              )}
              {age != null && (
                <div className="flex gap-4">
                  <span className="text-gray-400 w-16">年齢</span>
                  <span>{age}歳</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {person.description && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-sm text-gray-700 whitespace-pre-wrap">
              {person.description}
            </p>
          </div>
        )}

        {/* カスタムフィールド */}
        {fieldDefinitions.map((def) => {
          const cf = person.customFields.find((f) => f.fieldId === def.id);
          if (!cf) return null;
          return (
            <div
              key={def.id}
              className="mt-3 flex gap-4 text-sm border-t border-gray-100 pt-3"
            >
              <span className="text-gray-400 w-16">{def.label}</span>
              <span className="text-gray-700">{cf.value}</span>
            </div>
          );
        })}
      </div>

      {/* 関係性セクション */}
      {person.relations.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-base font-semibold text-gray-700 mb-4">関係性</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {person.relations.map((rel, i) => {
              const relType = relationTypes.find(
                (rt) => rt.id === rel.relationTypeId
              );
              const target = allPersons.find(
                (p) => p.id === rel.targetPersonId
              );
              if (!relType || !target) return null;
              return (
                <RelationLink
                  key={i}
                  relationType={relType}
                  targetPerson={target}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
