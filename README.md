# Sprinkles

Sprinkles is a CLI tool I built to simplify Spring Boot project creation and generate CRUD resources directly from the terminal.

It uses Spring Initializr to create projects based on the selected configuration and can generate Java code inside existing Spring Boot applications.

I started this project to make my own development workflow easier while learning more about CLI development with TypeScript.

## Demo

Here's Sprinkles in action, from creating a Spring Boot project to generating a CRUD resource for a `Book` entity.

![Sprinkles Demo](docs/assets/demo.gif)

## Features

- **Project Generation:** Create Spring Boot projects with Maven or Gradle using Spring Initializr.
- **Configuration Reuse:** Save project settings and reuse them when creating new applications.
- **CRUD Generation:** Generate entities, repositories, DTOs, services and controllers.
- **JSON Configuration:** Define entity fields in a JSON file instead of using interactive prompts.
- **Safe Generation:** Validate project names and avoid overwriting existing files.
- **MCP Integration:** An MCP server is currently in development.

## Installation

Sprinkles is published on npm. You can run it with `npx` or install it globally.

### Using npx

Run Sprinkles without installing it globally:

```bash
npx sprinkles-cli my-api
```

### Global Installation

Install Sprinkles globally:

```bash
npm install -g sprinkles-cli
```

Once installed, create a project using:

```bash
sprinkles my-api
```

## Creating a Spring Boot Project

Run Sprinkles followed by the project name:

```bash
sprinkles my-api
```

The CLI guides you through the configuration, including:

- Build tool (Maven or Gradle)
- Java version
- Spring Boot version
- Dependencies
- Project metadata

After configuration, Sprinkles downloads the generated project from Spring Initializr and extracts it into a new directory.

I chose to keep the standard Spring Initializr structure, without adding example controllers or unnecessary packages.

### Reusing Project Configurations

You can save your project configuration for future use:

```bash
sprinkles my-api --save-config
```

This saves the selected settings to a `sprinkles.json` file.

To create another project using an existing configuration:

```bash
sprinkles another-api --config sprinkles.json
```

By default, the metadata stored in the configuration is preserved.

To use the new project name as the artifact ID and regenerate the package name:

```bash
sprinkles another-api --config sprinkles.json --use-project-name
```

## Generating CRUD Resources

Sprinkles can also generate a complete CRUD structure inside an existing Spring Boot project.

Navigate to your project:

```bash
cd my-api
```

Run:

```bash
sprinkles generate entity Book
```

The CLI detects the project's Java package and asks you to define the entity fields, their types and whether they are required.

For example:

| Field | Type | Required |
|---|---|---|
| title | String | Yes |
| author | String | Yes |
| pages | Integer | No |
| price | BigDecimal | No |
| publishedAt | LocalDate | No |

Sprinkles generates the following structure:

```text
src/main/java/com/example/myapi/
├── MyApiApplication.java
├── entity/
│   └── Book.java
├── repository/
│   └── BookRepository.java
├── dto/
│   ├── BookRequest.java
│   └── BookResponse.java
├── service/
│   └── BookService.java
└── controller/
    └── BookController.java
```

Each generated file has a specific responsibility:

- **Entity:** Defines the JPA entity and its fields.
- **Repository:** Handles database operations using Spring Data JPA.
- **Request DTO:** Defines the data received by the API.
- **Response DTO:** Defines the data returned by the API.
- **Service:** Implements the CRUD operations.
- **Controller:** Exposes the REST endpoints.

### Generated Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/books` | Create a book |
| GET | `/api/books` | List all books |
| GET | `/api/books/{id}` | Find a book by ID |
| PUT | `/api/books/{id}` | Update a book |
| DELETE | `/api/books/{id}` | Delete a book |

Supported field types currently include `String`, `Integer`, `Long`, `Boolean`, `BigDecimal` and `LocalDate`.

The generated entity includes JPA annotations, an automatically generated `Long` primary key, a default constructor and column constraints for required fields.

I made sure existing files are not overwritten. If generation fails, Sprinkles tries to remove the files created during that operation.

**Requirements:** CRUD generation requires Spring Web, Spring Data JPA and the appropriate database configuration.

### Generating from a JSON File

You can also describe entity fields in a JSON file instead of answering interactive prompts.

For example, create a `book.json` file:

```json
{
  "fields": [
    { "name": "title", "type": "String", "required": true },
    { "name": "author", "type": "String", "required": true },
    { "name": "pages", "type": "Integer", "required": false }
  ]
}
```

Then run:

```bash
sprinkles generate entity Book --config book.json
```

The entity name comes from the command line. It must start with an uppercase letter, and field names must start with a lowercase letter.

At least one field is required. Names cannot be Java keywords or duplicated, and `id` is reserved because it is generated automatically.

> This option is not part of the `0.2.0` release on npm yet. To use it, [run Sprinkles from source](#development).

## MCP Server (Work in Progress)

I'm also building a [Model Context Protocol](https://modelcontextprotocol.io) server in `mcp-server/`, allowing AI assistants to interact with Sprinkles.

The server uses Java 21, Spring Boot and Spring AI, and communicates over stdio.

### Available Tools

| Tool | Description |
|---|---|
| `get_sprinkles_commands` | Lists the Sprinkles commands and explains their usage. |
| `get_sprinkles_version` | Returns the version of the installed Sprinkles CLI. |

The tools for creating projects and generating CRUD resources are not implemented yet.

### Building

The server requires JDK 21 or later, and the `sprinkles` command must be available in your `PATH`.

```bash
cd mcp-server
./mvnw clean package
```

### Client Configuration

Add the server to your MCP client, replacing the path with the location of your clone. The exact configuration file depends on the client.

```json
{
  "mcpServers": {
    "sprinkles": {
      "command": "java",
      "args": [
        "-jar",
        "/absolute/path/to/Sprinkles/mcp-server/target/sprinkles-mcp-0.0.1-SNAPSHOT.jar"
      ]
    }
  }
}
```

### Roadmap

- [x] MCP server setup over stdio.
- [x] Command reference and version tools.
- [x] CLI executor with timeout and error handling.
- [ ] Tool to create Spring Boot projects.
- [ ] Tool to generate CRUD resources.

## Running the Generated Project

After creating a project, navigate to its directory:

```bash
cd my-api
```

For Gradle projects:

```bash
./gradlew bootRun
```

For Maven projects:

```bash
./mvnw spring-boot:run
```

A compatible Java JDK is required.

Applications using Spring Data JPA may also require database configuration before they can start successfully.

## Development

To run Sprinkles locally:

```bash
git clone https://github.com/messeyes/Sprinkles.git
cd Sprinkles
npm install
npm run build
```

Link the CLI locally:

```bash
npm link
```

You can now run:

```bash
sprinkles my-api
```

To run the automated tests:

```bash
npm test
```

## Contributing

I am open to contributions, suggestions and bug reports.

If you find a problem or have an idea for improvement, feel free to open an issue or submit a pull request.