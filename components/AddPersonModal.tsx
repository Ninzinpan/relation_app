"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { FieldDefinition } from "@/lib/types";

interface Props {
  fieldDefinitions: FieldDefinition[];
  onClose: () => void;
}

export default function AddPersonModal({ fieldDefinitions, onClose }: Props) {
  const router = useRouter();
  const currentYear = new Date().getFullYear();

  const [name, setName] = useState("");
  const [occupation, setOccupation] = useState("");
  const [birthYear, setBirthYear] = useState("");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [customFields, setCustomFields] = useState<{ fieldId: string; value: string }[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const age = birthYear !== "" ? currentYear - Number(birthYear) : null;
  const photoSrc = photo ? `/api/uploads/${photo.replace("uploads/", "")}` : null;

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/uploads", { method: "POST", body: formData });
    if (res.ok) {
      const data = await res.json();
      setPhoto(data.path);
    }
    e.target.value = "";
  }

  function handleCustomFieldChange(fieldId: string, value: string) {
    setCustomFields((prev) =>
      prev.some((f) => f.fieldId === fieldId)
        ? prev.map((f) => (f.fieldId === fieldId ? { fieldId, value } : f))
        : [...prev, { fieldId, value }]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("名前は必須です");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/persons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          occupation: occupation.trim() || null,
          birthYear: birthYear !== "" ? Number(birthYear) : null,
          description: description.trim() || null,
          photo,
          customFields: customFields.filter((f) => f.value.trim() !== ""),
          relations: [],
        }),
      });

      if (!res.ok) throw new Error("保存に失敗しました");
      const created = await res.json();
      router.push(`/person/${created.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "エラーが発生しました");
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
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h2 className="text-base font-semibold text-gray-800 mb-5">新しい人物を追加</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* 写真 */}
            <div className="flex justify-center">
              <div
                onClick={() => fileInputRef.current?.click()}
                className="w-24 h-24 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center cursor-pointer ring-2 ring-blue-400 ring-offset-2 relative"
              >
                {photoSrc ? (
                  <Image
                    src={photoSrc}
                    alt="写真"
                    width={96}
                    height={96}
                    className="object-cover w-full h-full"
                  />
                ) : (
                  <span className="text-gray-400 text-5xl">👤</span>
                )}
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center rounded-full">
                  <span className="text-white text-xs font-medium">
                    {photo ? "変更" : "追加"}
                  </span>
                </div>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>

            {/* 名前 */}
            <div>
              <label className="block text-sm text-gray-600 mb-1">
                名前 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="名前を入力"
                autoFocus
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            {/* 職業 */}
            <div>
              <label className="block text-sm text-gray-600 mb-1">職業</label>
              <input
                type="text"
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                placeholder="例: エンジニア"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            {/* 生年 */}
            <div>
              <label className="block text-sm text-gray-600 mb-1">生年</label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  value={birthYear}
                  onChange={(e) => setBirthYear(e.target.value)}
                  placeholder="例: 1990"
                  className="w-32 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
                {age != null && (
                  <span className="text-sm text-gray-400">{age}歳</span>
                )}
              </div>
            </div>

            {/* メモ */}
            <div>
              <label className="block text-sm text-gray-600 mb-1">メモ・説明</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="メモを入力"
                rows={3}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
              />
            </div>

            {/* カスタムフィールド */}
            {fieldDefinitions.map((def) => {
              const current = customFields.find((f) => f.fieldId === def.id);
              return (
                <div key={def.id}>
                  <label className="block text-sm text-gray-600 mb-1">{def.label}</label>
                  <input
                    type="text"
                    value={current?.value ?? ""}
                    onChange={(e) => handleCustomFieldChange(def.id, e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                </div>
              );
            })}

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
                disabled={saving || !name.trim()}
                className="flex-1 px-4 py-2 text-sm rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? "保存中..." : "追加"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
