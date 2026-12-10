import {
  afterEach,
  describe,
  expect,
  it
} from "vitest";

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = fileURLToPath(
  new URL("..", import.meta.url)
);

const temporaryDirectories: string[] = [];

function runCli(
  args: string[],
  cwd: string = repositoryRoot
) {
  return spawnSync(
    process.execPath,
    [
      "--import",
      path.join(
        repositoryRoot,
        "node_modules/tsx/dist/loader.mjs"
      ),
      path.join(repositoryRoot, "src/index.ts"),
      ...args
    ],
    {
      cwd,
      encoding: "utf8",
      timeout: 5000
    }
  );
}

function createTemporarySpringProject(): string {
  const cwd = fs.mkdtempSync(
    path.join(os.tmpdir(), "sprinkles-test-")
  );

  temporaryDirectories.push(cwd);

  const sourcePath = path.join(
    cwd,
    "src/main/java/com/example/demo"
  );

  fs.mkdirSync(sourcePath, {
    recursive: true
  });

  fs.writeFileSync(
    path.join(cwd, "pom.xml"),
    `<project>
      <modelVersion>4.0.0</modelVersion>
      <groupId>com.example</groupId>
      <artifactId>demo</artifactId>
      <version>0.0.1-SNAPSHOT</version>
    </project>`
  );

  fs.writeFileSync(
    path.join(sourcePath, "DemoApplication.java"),
    `package com.example.demo;

import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class DemoApplication {
}`
  );

  return cwd;
}

afterEach(() => {
  for (const directory of temporaryDirectories) {
    fs.rmSync(directory, {
      recursive: true,
      force: true
    });
  }

  temporaryDirectories.length = 0;
});

describe("CLI commands", () => {
  it("shows the root help", () => {
    const result = runCli(["--help"]);

    expect(result.status).toBe(0);

    expect(result.stdout).toContain(
      "Usage: sprinkles [options] [command] <project-name>"
    );

    expect(result.stdout).toContain("--config <path>");
    expect(result.stdout).toContain("--save-config");
    expect(result.stdout).toContain("--use-project-name");
    expect(result.stdout).toContain("generate");
  });

  it("shows help for generate and generate entity", () => {
    const generate = runCli(["generate", "--help"]);

    const entity = runCli([
      "generate",
      "entity",
      "--help"
    ]);

    expect(generate.status).toBe(0);

    expect(generate.stdout).toContain(
      "Generate resources for a Spring Boot project"
    );

    expect(entity.status).toBe(0);

    expect(entity.stdout).toContain(
      "Usage: sprinkles generate entity [options] <name>"
    );

    expect(entity.stdout).toContain("--config <path>");

    expect(entity.stdout).toContain(
      "load entity configuration from a JSON file"
    );
  });

  it("rejects invalid option combinations", () => {
    const both = runCli([
      "demo",
      "--config",
      "missing.json",
      "--save-config"
    ]);

    const useProjectName = runCli([
      "demo",
      "--use-project-name"
    ]);

    expect(both.status).toBe(1);

    expect(both.stderr).toContain(
      "Use --config or --save-config, not both."
    );

    expect(useProjectName.status).toBe(1);

    expect(useProjectName.stderr).toContain(
      "--use-project-name requires --config."
    );
  });

  it("rejects invalid project names", () => {
    const result = runCli(["1invalid"]);

    expect(result.status).toBe(1);

    expect(result.stderr).toContain(
      "Invalid project name."
    );
  });

  it("reports missing configuration files", () => {
    const result = runCli([
      "demo",
      "--config",
      "missing.json"
    ]);

    expect(result.status).toBe(1);

    expect(result.stderr).toContain(
      "Could not read configuration file:"
    );
  });

  it("reports entity generation outside a Spring project", () => {
    const cwd = fs.mkdtempSync(
      path.join(os.tmpdir(), "sprinkles-test-")
    );

    temporaryDirectories.push(cwd);

    const result = runCli(
      ["generate", "entity", "Book"],
      cwd
    );

    expect(result.status).toBe(1);

    expect(result.stderr).toContain(
      "No Maven or Gradle project found"
    );
  });

  it("generates entity resources from a JSON configuration", () => {
    const cwd = createTemporarySpringProject();

    fs.writeFileSync(
      path.join(cwd, "entity.json"),
      JSON.stringify({
        fields: [
          {
            name: "title",
            type: "String",
            required: true
          }
        ]
      })
    );

    const result = runCli(
      [
        "generate",
        "entity",
        "Book",
        "--config",
        "entity.json"
      ],
      cwd
    );

    expect(result.error).toBeUndefined();
    expect(result.status).toBe(0);

    expect(result.stdout).toContain(
      "Resources generated successfully!"
    );

    expect(result.stdout).not.toContain(
      "Configuring entity:"
    );

    const sourcePath = path.join(
      cwd,
      "src/main/java/com/example/demo"
    );

    const expectedFiles = [
      "entity/Book.java",
      "repository/BookRepository.java",
      "dto/BookRequest.java",
      "dto/BookResponse.java",
      "service/BookService.java",
      "controller/BookController.java"
    ];

    for (const file of expectedFiles) {
      expect(
        fs.existsSync(path.join(sourcePath, file)),
        `Expected generated file: ${file}`
      ).toBe(true);
    }
  });

  it("reports missing entity configuration files", () => {
    const cwd = createTemporarySpringProject();

    const result = runCli(
      [
        "generate",
        "entity",
        "Book",
        "--config",
        "missing.json"
      ],
      cwd
    );

    expect(result.error).toBeUndefined();
    expect(result.status).toBe(1);

    expect(result.stderr).toContain(
      "Could not read configuration file:"
    );

    expect(result.stdout).not.toContain(
      "Configuring entity:"
    );
  });

  it("rejects invalid entity configuration files", () => {
    const cwd = createTemporarySpringProject();

    fs.writeFileSync(
      path.join(cwd, "entity.json"),
      JSON.stringify({
        fields: []
      })
    );

    const result = runCli(
      [
        "generate",
        "entity",
        "Book",
        "--config",
        "entity.json"
      ],
      cwd
    );

    expect(result.error).toBeUndefined();
    expect(result.status).toBe(1);

    expect(result.stderr).toContain(
      "Entity must have at least one field."
    );

    expect(result.stdout).not.toContain(
      "Resources generated successfully!"
    );
  });
});