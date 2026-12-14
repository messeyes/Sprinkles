package dev.sprinkles.mcp.service;

import dev.sprinkles.mcp.executor.SprinklesExecutor;
import org.springframework.stereotype.Service;

@Service
public class SprinklesService {

    private final SprinklesExecutor sprinklesExecutor;

    public SprinklesService(SprinklesExecutor sprinklesExecutor) {
        this.sprinklesExecutor = sprinklesExecutor;
    }

    public String getVersion() {
        return sprinklesExecutor.execute("--version");
    }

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
                    Generate CRUD resources interactively.

                sprinkles generate entity <entity-name> --config <path>
                    Generate CRUD resources using a JSON configuration
                    without interactive prompts.

                sprinkles --help
                    Display available commands.

                sprinkles --version
                    Display the installed version.
                """;
    }
}