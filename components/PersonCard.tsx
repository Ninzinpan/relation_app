"use client";

import Link from "next/link";
import Image from "next/image";
import { Person } from "@/lib/types";

interface Props {
  person: Person;
  onDelete: (id: string) => void;
}

export default function PersonCard({ person, onDelete }: Props) {
  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm(`「${person.name}」を削除しますか？`)) {
      onDelete(person.id);
    }
  };

  return (
    <Link href={`/person/${person.id}`}>
      <div className="relative bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-pointer group">
        <button
          onClick={handleDelete}
          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-red-100 text-red-500 text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-200 z-10"
          aria-label="削除"
        >
          ✕
        </button>
        <div className="flex flex-col items-center gap-2">
          <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center flex-shrink-0">
            {person.photo ? (
              <Image
                src={`/api/uploads/${person.photo.replace("uploads/", "")}`}
                alt={person.name}
                width={64}
                height={64}
                className="object-cover w-full h-full"
              />
            ) : (
              <span className="text-gray-400 text-3xl">👤</span>
            )}
          </div>
          <div className="text-center">
            <p className="font-semibold text-gray-800 text-sm">{person.name}</p>
            {person.occupation && (
              <p className="text-xs text-gray-500 mt-0.5">{person.occupation}</p>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
