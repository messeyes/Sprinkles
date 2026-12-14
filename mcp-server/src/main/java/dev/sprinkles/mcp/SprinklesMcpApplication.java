package dev.sprinkles.mcp;

import dev.sprinkles.mcp.tools.SprinklesTools;
import org.springframework.ai.tool.ToolCallbackProvider;
import org.springframework.ai.tool.method.MethodToolCallbackProvider;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class SprinklesMcpApplication {

    public static void main(String[] args) {
        SpringApplication.run(SprinklesMcpApplication.class, args);
    }

    @Bean
    public ToolCallbackProvider sprinklesToolProvider(
            SprinklesTools sprinklesTools
    ) {
        return MethodToolCallbackProvider.builder()
                .toolObjects(sprinklesTools)
                .build();
    }
}