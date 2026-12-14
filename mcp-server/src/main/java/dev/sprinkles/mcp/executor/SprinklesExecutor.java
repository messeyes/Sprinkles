package dev.sprinkles.mcp.executor;

import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;

@Component
public class SprinklesExecutor {

    private static final long TIMEOUT_SECONDS = 60;

    public String execute(String... args) {
        return executeInDirectory(
                Path.of("").toAbsolutePath(),
                args
        );
    }

    public String executeInDirectory(
            Path directory,
            String... args
    ) {
        List<String> command = new ArrayList<>();

        command.add("sprinkles");
        command.addAll(Arrays.asList(args));

        Process process = null;

        try {
            ProcessBuilder builder = new ProcessBuilder(command);

            builder.directory(directory.toFile());
            builder.redirectErrorStream(true);

            process = builder.start();
            process.getOutputStream().close();

            Process runningProcess = process;

            var output = CompletableFuture.supplyAsync(() -> {
                try {
                    return new String(
                            runningProcess.getInputStream().readAllBytes(),
                            StandardCharsets.UTF_8
                    );
                } catch (IOException e) {
                    throw new IllegalStateException(
                            "Failed to read Sprinkles output.", e
                    );
                }
            });

            if (!process.waitFor(TIMEOUT_SECONDS, TimeUnit.SECONDS)) {
                throw new IllegalStateException(
                        "Sprinkles command timed out."
                );
            }

            String result = output.get(5, TimeUnit.SECONDS).trim();

            if (process.exitValue() != 0) {
                throw new IllegalStateException(
                        "Sprinkles command failed: " + result
                );
            }

            return result;

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();

            throw new IllegalStateException(
                    "Command execution interrupted.", e
            );

        } catch (IOException e) {
            throw new IllegalStateException(
                    "Could not start Sprinkles CLI. "
                            + "Check if it is installed and available in PATH.",
                    e
            );

        } catch (ExecutionException | TimeoutException e) {
            throw new IllegalStateException(
                    "Failed to read Sprinkles CLI output.", e
            );

        } finally {
            if (process != null && process.isAlive()) {
                process.destroyForcibly();
            }
        }
    }
}