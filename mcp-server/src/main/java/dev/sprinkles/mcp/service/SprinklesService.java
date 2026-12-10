package dev.sprinkles.mcp.service;

@Service
public class SprinklesService {

    public String getCommands() {
        return """

                Available Sprinkles commands:

                sprinkles <project-name>
                    Create a Spring Boot project.

                sprinkles <project-name> --save-config
                    Save the project configuration.

                sprinkles <project-name> --config <path>
                    Create a project using an existing configuration.

                sprinkles <project-name> --config <path> --use-project-name
                    Update project metadata using the new project name.

                sprinkles generate entity <entity-name>
                    Generate CRUD resources for an entity.

                sprinkles --help
                    Display available commands.

                sprinkles --version
                    Display the installed version.
                """;
    }
}
    