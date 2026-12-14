package dev.sprinkles.mcp.tools;

import dev.sprinkles.mcp.service.SprinklesService;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.stereotype.Component;


@Component
public class SprinklesTools {

    private final SprinklesService sprinklesService;

    public SprinklesTools(SprinklesService sprinklesService) {
        this.sprinklesService = sprinklesService;
    }

    @Tool(
        name = "get_sprinkles_commands",
        description = "Lists available Sprinkles CLI commands and explains their usage."
    )

    public String getCommands() {
        return sprinklesService.getCommands();
    }

    @Tool(
        name = "get_sprinkles_version",
        description = "Returns the installed version of the Sprinkles CLI."
    )
    public String getVersion() {
        return sprinklesService.getVersion();
    }
}