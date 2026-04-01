"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Person, RelationType } from "@/lib/types";

const NEW_TYPE_VALUE = "__new__";

interface Props {
  person: Person;
  allPersons: Person[];
  relationTypes: RelationType[];
  onClose: () => void;
}

export default function AddRelationModal({
  person,
  allPersons,
  relationTypes,
  onClose,
}: Props) {
  const router = useRouter();
  const [selectedTypeId, setSelectedTypeId] = useState("");
  const [newTypeLabel, setNewTypeLabel] = useState("");
  const [targetPersonId, setTargetPersonId] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const others = allPersons.filter((p) => p.id !== person.id);
  const isNew = selectedTypeId === NEW_TYPE_VALUE;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!selectedTypeId) {
      setError("関係性を選択してください");
      return;
    }
    if (isNew && !newTypeLabel.trim()) {
      setError("新しい関係性の名前を入力してください");
      return;
    }
    if (!targetPersonId) {
      setError("相手を選択してください");
      return;
    }

    setSaving(true);
    try {
      let relationTypeId = selectedTypeId;

      if (isNew) {
        const res = await fetch("/api/relation-types", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ label: newTypeLabel.trim() }),
        });
        if (!res.ok) throw new Error("関係性タイプの作成に失敗しました");
        const created = await res.json();
        relationTypeId = created.id;
      }

      const alreadyExists = person.relations.some(
        (r) => r.relationTypeId === relationTypeId && r.targetPersonId === targetPersonId
      );
      if (alreadyExists) {
        setError("その関係性はすでに登録されています");
        setSaving(false);
        return;
      }

      const newRelations = [
        ...person.relations,
        { relationTypeId, targetPersonId },
      ];

      const res = await fetch(`/api/persons/${person.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ relations: newRelations }),
      });
      if (!res.ok) throw new Error("保存に失敗しました");

      router.refresh();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "エラーが発生しました");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-sm mx-4">
        <h2 className="text-base font-semibold text-gray-800 mb-5">
          関係性を追加
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1">関係性</label>
            <select
              value={selectedTypeId}
              onChange={(e) => setSelectedTypeId(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <option value="">選択してください</option>
              {relationTypes.map((rt) => (
                <option key={rt.id} value={rt.id}>
                  {rt.label}
                </option>
              ))}
              <option value={NEW_TYPE_VALUE}>＋ 新しい関係性を作成...</option>
            </select>
          </div>

          {isNew && (
            <div>
              <label className="block text-sm text-gray-600 mb-1">
                新しい関係性の名前
              </label>
              <input
                type="text"
                value={newTypeLabel}
                onChange={(e) => setNewTypeLabel(e.target.value)}
                placeholder="例: 同僚、幼馴染..."
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                autoFocus
              />
            </div>
          )}

          <div>
            <label className="block text-sm text-gray-600 mb-1">相手</label>
            <select
              value={targetPersonId}
              onChange={(e) => setTargetPersonId(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <option value="">選択してください</option>
              {others.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50"
            >
              キャンセル
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 px-4 py-2 text-sm rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? "保存中..." : "追加"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
