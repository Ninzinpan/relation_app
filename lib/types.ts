export interface CustomField {
  fieldId: string;
  value: string;
}

export interface Relation {
  relationTypeId: string;
  targetPersonId: string;
}

export interface Person {
  id: string;
  name: string;
  photo: string | null;
  birthYear: number | null;
  occupation: string | null;
  description: string | null;
  customFields: CustomField[];
  relations: Relation[];
  createdAt: string;
}

export interface FieldDefinition {
  id: string;
  label: string;
}

export interface RelationType {
  id: string;
  label: string;
}

export interface Database {
  persons: Person[];
  fieldDefinitions: FieldDefinition[];
  relationTypes: RelationType[];
}
