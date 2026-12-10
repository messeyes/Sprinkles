import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach
} from "vitest";

import {
  mkdtemp,
  writeFile,
  rm
} from "node:fs/promises";

import os from "node:os";
import path from "node:path";

import {
  validateEntityConfig,
  loadEntityConfig
} from "../src/core/config/entity-config.js";

const validConfig = {
  fields: [
    {
      name: "title",
      type: "String",
      required: true
    },
    {
      name: "price",
      type: "BigDecimal",
      required: false
    }
  ]
};

describe("validateEntityConfig", () => {
  it("accepts a valid entity configuration", () => {
    const result = validateEntityConfig(
      validConfig,
      "Book"
    );

    expect(result).toEqual({
      name: "Book",
      fields: validConfig.fields
    });
  });

  it("rejects invalid configuration objects", () => {
    expect(() =>
      validateEntityConfig(null, "Book")
    ).toThrow("Invalid entity configuration.");
  });

  it("rejects missing fields", () => {
    expect(() =>
      validateEntityConfig({}, "Book")
    ).toThrow("Invalid entity fields.");
  });

  it("rejects empty fields", () => {
    expect(() =>
      validateEntityConfig({ fields: [] }, "Book")
    ).toThrow("Entity must have at least one field.");
  });

  it("rejects invalid field objects", () => {
    expect(() =>
      validateEntityConfig(
        { fields: [null] },
        "Book"
      )
    ).toThrow("Invalid field configuration.");
  });

  it("rejects unsupported field types", () => {
    expect(() =>
      validateEntityConfig({
        fields: [
          {
            name: "title",
            type: "Object",
            required: true
          }
        ]
      }, "Book")
    ).toThrow("Unsupported field type: Object");
  });

  it("rejects duplicate fields", () => {
    expect(() =>
      validateEntityConfig({
        fields: [
          validConfig.fields[0],
          validConfig.fields[0]
        ]
      }, "Book")
    ).toThrow("Duplicate field name: title");
  });

  it("rejects manually defined id fields", () => {
    expect(() =>
      validateEntityConfig({
        fields: [
          {
            name: "id",
            type: "Long",
            required: true
          }
        ]
      }, "Book")
    ).toThrow('Field "id" is generated automatically.');
  });

  it("rejects non-boolean required values", () => {
    expect(() =>
      validateEntityConfig({
        fields: [
          {
            name: "title",
            type: "String",
            required: "true"
          }
        ]
      }, "Book")
    ).toThrow("Invalid field configuration.");
  });

  it("rejects invalid entity names", () => {
    expect(() =>
      validateEntityConfig(validConfig, "book")
    ).toThrow(
      "Entity name must start with an uppercase letter."
    );
  });
});

describe("loadEntityConfig", () => {
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await mkdtemp(
      path.join(os.tmpdir(), "sprinkles-entity-")
    );
  });

  afterEach(async () => {
    await rm(tempDir, {
      recursive: true,
      force: true
    });
  });

  it("loads a valid JSON configuration", async () => {
    const filePath = path.join(tempDir, "entity.json");

    await writeFile(
      filePath,
      JSON.stringify(validConfig),
      "utf-8"
    );

    const result = await loadEntityConfig(
      filePath,
      "Book"
    );

    expect(result).toEqual({
      name: "Book",
      fields: validConfig.fields
    });
  });

  it("rejects missing configuration files", async () => {
    const filePath = path.join(tempDir, "missing.json");

    await expect(
      loadEntityConfig(filePath, "Book")
    ).rejects.toThrow(
      "Could not read configuration file:"
    );
  });

  it("rejects malformed JSON", async () => {
    const filePath = path.join(tempDir, "entity.json");

    await writeFile(filePath, "{ invalid json", "utf-8");

    await expect(
      loadEntityConfig(filePath, "Book")
    ).rejects.toThrow(
      "Configuration file contains invalid JSON."
    );
  });
});