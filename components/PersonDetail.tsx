"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Person, FieldDefinition, RelationType } from "@/lib/types";
import RelationLink from "./RelationLink";
import AddRelationModal from "./AddRelationModal";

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
  const router = useRouter();
  const currentYear = new Date().getFullYear();

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showAddRelation, setShowAddRelation] = useState(false);

  // 編集用の一時状態
  const [editName, setEditName] = useState(person.name);
  const [editOccupation, setEditOccupation] = useState(person.occupation ?? "");
  const [editBirthYear, setEditBirthYear] = useState(
    person.birthYear != null ? String(person.birthYear) : ""
  );
  const [editDescription, setEditDescription] = useState(
    person.description ?? ""
  );
  const [editPhoto, setEditPhoto] = useState<string | null>(person.photo);
  const [editCustomFields, setEditCustomFields] = useState<
    { fieldId: string; value: string }[]
  >(person.customFields.map((f) => ({ ...f })));

  const fileInputRef = useRef<HTMLInputElement>(null);

  const age =
    person.birthYear != null ? currentYear - person.birthYear : null;
  const editAge =
    editBirthYear !== "" ? currentYear - Number(editBirthYear) : null;

  function startEdit() {
    setEditName(person.name);
    setEditOccupation(person.occupation ?? "");
    setEditBirthYear(person.birthYear != null ? String(person.birthYear) : "");
    setEditDescription(person.description ?? "");
    setEditPhoto(person.photo);
    setEditCustomFields(person.customFields.map((f) => ({ ...f })));
    setEditing(true);
  }

  function cancelEdit() {
    setEditing(false);
  }

  async function handlePhotoClick() {
    if (!editing) return;
    fileInputRef.current?.click();
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/uploads", { method: "POST", body: formData });
    if (res.ok) {
      const data = await res.json();
      setEditPhoto(data.path);
    }
    // reset so the same file can be selected again
    e.target.value = "";
  }

  function handleCustomFieldChange(fieldId: string, value: string) {
    setEditCustomFields((prev) =>
      prev.some((f) => f.fieldId === fieldId)
        ? prev.map((f) => (f.fieldId === fieldId ? { fieldId, value } : f))
        : [...prev, { fieldId, value }]
    );
  }

  async function handleSave() {
    if (!editName.trim()) return;
    setSaving(true);

    const patch: Partial<Person> = {
      name: editName.trim(),
      occupation: editOccupation.trim() || null,
      birthYear: editBirthYear !== "" ? Number(editBirthYear) : null,
      description: editDescription.trim() || null,
      photo: editPhoto,
      customFields: editCustomFields.filter((f) => f.value.trim() !== ""),
    };

    const res = await fetch(`/api/persons/${person.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });

    setSaving(false);
    if (res.ok) {
      setEditing(false);
      router.refresh();
    }
  }

  const photoSrc = editing
    ? editPhoto
      ? `/api/uploads/${editPhoto.replace("uploads/", "")}`
      : null
    : person.photo
    ? `/api/uploads/${person.photo.replace("uploads/", "")}`
    : null;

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
        <div className="flex justify-between items-start mb-4">
          <span />
          {!editing ? (
            <button
              onClick={startEdit}
              className="text-sm text-gray-500 hover:text-gray-800 border border-gray-300 rounded-lg px-3 py-1 hover:border-gray-400 transition-colors"
            >
              編集
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={cancelEdit}
                className="text-sm text-gray-500 hover:text-gray-800 border border-gray-300 rounded-lg px-3 py-1 hover:border-gray-400 transition-colors"
              >
                変更取り消し
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !editName.trim()}
                className="text-sm text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 rounded-lg px-4 py-1 transition-colors"
              >
                {saving ? "保存中…" : "保存"}
              </button>
            </div>
          )}
        </div>

        <div className="flex gap-5 items-start">
          {/* 写真エリア */}
          <div
            onClick={handlePhotoClick}
            className={`w-24 h-24 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center flex-shrink-0 relative ${
              editing ? "cursor-pointer ring-2 ring-blue-400 ring-offset-2" : ""
            }`}
          >
            {photoSrc ? (
              <Image
                src={photoSrc}
                alt={editing ? editName : person.name}
                width={96}
                height={96}
                className="object-cover w-full h-full"
              />
            ) : (
              <span className="text-gray-400 text-5xl">👤</span>
            )}
            {editing && (
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center rounded-full">
                <span className="text-white text-xs font-medium">変更</span>
              </div>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />

          <div className="flex-1">
            {editing ? (
              <>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="名前（必須）"
                  className="text-2xl font-bold text-gray-900 border-b border-gray-300 focus:border-blue-500 outline-none w-full mb-1"
                />
                <input
                  type="text"
                  value={editOccupation}
                  onChange={(e) => setEditOccupation(e.target.value)}
                  placeholder="職業"
                  className="text-gray-500 border-b border-gray-300 focus:border-blue-500 outline-none w-full mt-1 text-sm"
                />
                <div className="mt-3 space-y-2 text-sm text-gray-600">
                  <div className="flex gap-4 items-center">
                    <span className="text-gray-400 w-16 flex-shrink-0">生年</span>
                    <input
                      type="number"
                      value={editBirthYear}
                      onChange={(e) => setEditBirthYear(e.target.value)}
                      placeholder="例: 1990"
                      className="border-b border-gray-300 focus:border-blue-500 outline-none w-28"
                    />
                    {editAge != null && (
                      <span className="text-gray-400 text-xs">（{editAge}歳）</span>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <>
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
              </>
            )}
          </div>
        </div>

        {/* 説明 */}
        <div className="mt-4 pt-4 border-t border-gray-100">
          {editing ? (
            <textarea
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              placeholder="メモ・説明"
              rows={3}
              className="text-sm text-gray-700 border border-gray-300 focus:border-blue-500 outline-none rounded-lg p-2 w-full resize-none"
            />
          ) : (
            person.description && (
              <p className="text-sm text-gray-700 whitespace-pre-wrap">
                {person.description}
              </p>
            )
          )}
        </div>

        {/* カスタムフィールド */}
        {fieldDefinitions.map((def) => {
          if (editing) {
            const current = editCustomFields.find((f) => f.fieldId === def.id);
            return (
              <div
                key={def.id}
                className="mt-3 flex gap-4 text-sm border-t border-gray-100 pt-3 items-center"
              >
                <span className="text-gray-400 w-16 flex-shrink-0">{def.label}</span>
                <input
                  type="text"
                  value={current?.value ?? ""}
                  onChange={(e) =>
                    handleCustomFieldChange(def.id, e.target.value)
                  }
                  className="border-b border-gray-300 focus:border-blue-500 outline-none flex-1 text-gray-700"
                />
              </div>
            );
          }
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
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-700">関係性</h2>
          <button
            onClick={() => setShowAddRelation(true)}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            ＋ 追加
          </button>
        </div>
        {person.relations.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {person.relations.map((rel, i) => {
              const relType = relationTypes.find(
                (rt) => rt.id === rel.relationTypeId
              );
              const target = allPersons.find((p) => p.id === rel.targetPersonId);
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
        ) : (
          <p className="text-sm text-gray-400">関係性が登録されていません</p>
        )}
      </div>

      {showAddRelation && (
        <AddRelationModal
          person={person}
          allPersons={allPersons}
          relationTypes={relationTypes}
          onClose={() => setShowAddRelation(false)}
        />
      )}
    </div>
  );
}
