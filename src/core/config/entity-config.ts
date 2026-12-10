import { readFile } from "node:fs/promises";
import path from "node:path";

import type {
  EntityDefinition,
  EntityField,
  FieldType
} from "../../types/entity-definition.js";

import {
  validateEntityDefinition
} from "../../utils/validate-entity-definition.js";

export type EntityConfig = Omit<EntityDefinition, "name">;

function isRecord(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

export function validateEntityConfig(
  value: unknown,
  name: string
): EntityDefinition {
  if (!isRecord(value)) {
    throw new Error("Invalid entity configuration.");
  }

  if (!Array.isArray(value.fields)) {
    throw new Error("Invalid entity fields.");
  }

  const fields: EntityField[] = value.fields.map(
    (field: unknown) => {
      if (!isRecord(field)) {
        throw new Error("Invalid field configuration.");
      }

      if (
        typeof field.name !== "string" ||
        typeof field.type !== "string" ||
        typeof field.required !== "boolean"
      ) {
        throw new Error("Invalid field configuration.");
      }

      return {
        name: field.name,
        type: field.type as FieldType,
        required: field.required
      };
    }
  );

  const definition: EntityDefinition = {
    name,
    fields
  };

  validateEntityDefinition(definition);

  return definition;
}

export async function loadEntityConfig(
  filePath: string,
  name: string
): Promise<EntityDefinition> {
  const absolutePath = path.resolve(filePath);

  let content: string;

  try {
    content = await readFile(absolutePath, "utf-8");
  } catch {
    throw new Error(
      `Could not read configuration file: ${absolutePath}`
    );
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(content) as unknown;
  } catch {
    throw new Error(
      "Configuration file contains invalid JSON."
    );
  }

  return validateEntityConfig(parsed, name);
}