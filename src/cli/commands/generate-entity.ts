import {
  detectSpringProject
} from "../../core/project/detect-spring-project.js";

import {
  generateEntityResources
} from "../../generators/generate-entity-resources.js";

import {
  askEntityFields
} from "../prompts/entity-prompts.js";

import {
  loadEntityConfig
} from "../../core/config/entity-config.js";

export interface GenerateEntityOptions {
  config?: string;
}

export async function generateEntityCommand(
  name: string,
  configPath?: string
): Promise<void> {
  const project = await detectSpringProject();

  console.log(
    `\nProject package: ${project.packageName}`
  );

  const definition = configPath !== undefined
    ? await loadEntityConfig(configPath, name)
    : await askEntityFields(name);

  const {
    entityPath,
    repositoryPath,
    dtoPath,
    responseDtoPath,
    servicePath,
    controllerPath
  } = await generateEntityResources(
    project,
    definition
  );

  console.log(
    "\nResources generated successfully!"
  );

  console.log(`Entity: ${entityPath}`);
  console.log(`Repository: ${repositoryPath}`);
  console.log(`Request DTO: ${dtoPath}`);
  console.log(`Response DTO: ${responseDtoPath}`);
  console.log(`Service: ${servicePath}`);
  console.log(`Controller: ${controllerPath}`);
}