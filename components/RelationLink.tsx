"use client";

import Link from "next/link";
import Image from "next/image";
import { Person, RelationType } from "@/lib/types";

interface Props {
  relationType: RelationType;
  targetPerson: Person;
}

export default function RelationLink({ relationType, targetPerson }: Props) {
  return (
    <Link href={`/person/${targetPerson.id}`}>
      <div className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer">
        <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200 flex-shrink-0 flex items-center justify-center">
          {targetPerson.photo ? (
            <Image
              src={`/api/uploads/${targetPerson.photo.replace("uploads/", "")}`}
              alt={targetPerson.name}
              width={40}
              height={40}
              className="object-cover w-full h-full"
            />
          ) : (
            <span className="text-gray-400 text-lg">👤</span>
          )}
        </div>
        <div>
          <span className="text-xs text-gray-500">{relationType.label}</span>
          <p className="text-sm font-medium text-gray-800">{targetPerson.name}</p>
        </div>
      </div>
    </Link>
  );
}
