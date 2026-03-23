# WIP (work in progress)


# CliMax - The World's First CLI-based Social Network for Developers

CliMax is a revolutionary social network designed specifically for developers, operating entirely through a Command Line Interface (CLI). This unique platform aims to provide a distraction-free, content-focused social experience without the clutter of traditional graphical interfaces.

## Project Overview

CliMax is the world's first social network for developers that uses a CLI (Command Line Interface) as its primary user interface. As the name suggests, this social network is installed globally via npm and is available for community interaction directly from your terminal.

### Key Features

- **CLI-based Interaction**: Interact with the social network using familiar command-line syntax.
- **Google Firebase Authentication**: Simple and secure login process.
- **Self-hosted Capability**: Run your own instance of CliMax.
- **Node System**: Your self-hosted instance can serve as a node in the network.
- **End-to-End Encryption**: Ensure your information remains secure.
- **Open Source**: Community-driven development and transparency.
- **No Ads**: Focus on content without distractions.
- **Developer-Centric**: Share code snippets, discuss tech, and connect with like-minded professionals.

### Project Goals

- Create a simple, interface-free social network focused on user content.
- Provide an ad-free experience.
- Offer self-hosting capabilities with interconnected nodes.
- Foster a community-driven, contributable platform.
- Avoid infinite scrolling and distracting feeds.
- Maintain simplicity in usage.

## Technology Stack

- Backend: MongoDB, Node.js, TypeScript, Express.js
- Authentication: Google Firebase Auth
- CLI Interface: Commander.js
- File Uploads: Multer
- Image Storage: Docker with MinIO or S3
- Terminal Image Rendering: ansiimage

## Project Structure

The project is divided into two main parts:
1. REST API (MEN stack: MongoDB, Express.js, Node.js)
2. Frontend based on Commander.js

API documentation will be available in Redoc format.

## Installation

```bash
npm install -g climax-social
```

## Configuration

Upon installation, CliMax creates a configuration folder at `~/.climax/config.json`:

```json
{
  "token": "wdijhfuiwehfiuwefwe1234567890",
  "exp_token": "2020-30-11",
  "base": "<default CliMax main node>",
  "nodes": [
    {
      "Server": "<default CliMax main node>",
      "Token": "<node token>",
      "Name": "<node name>"
    }
  ],
  "node_mode": true,
  // ... other configs
}
```

## Node System

When in node mode, each request is made simultaneously to the main node and subsequent nodes. This means that the CLI will display a single feed, but nodes are not public. Only users who add a node to their CLI have the right to view it, ensuring total privacy.

To access a specific node:

```bash
climax --node <nodename> mainfeed list
```

## Commands

### Login
```bash
climax login [--node <nodename>]
```
Redirects to a temporary local website with a minimal interface to select login method (Google, username/password, or Facebook) supported by Firebase auth.

### Friend Management
```bash
climax friend --email <email> | --id <user_id> [--accept]
climax unfriend --email <email> | --id <user_id>
```

### User Search
```bash
climax searchusers --query <search_term> [--page <page_number>]
```
Searches by email or username. Results are paginated (10 per page) and display name, username, biography, and censored email (e.g., eri****@ta***.com).

### Friend Search
```bash
climax searchfriends --query <search_term> [--page <page_number>]
```
Similar to user search but shows full data for friends.

### Post Management
```bash
climax post create --text <post_text> [--image <path/to/image>]
climax post edit <post_id> --text <new_text>
climax post delete <post_id>
```

### Feed
```bash
climax feed @username [--page <page_number>]
climax feed mine [--page <page_number>]
```
Lists user feed or personal feed. Each feed is paginated with 10 elements and includes text, creation date, update date, post ID, number of comments, and number of reactions.

### Messaging
```bash
climax message @username --text <message_text>
climax message list [--page <page_number>]
climax message read <message_id>
```

### Reactions
Users can react with any emoji. The system validates that it's an emoji and not text. When listing reactions, it shows a count and who reacted.

### Comments
There's only one level of comments. Users can create, delete, edit, and list comments.

### Profile
```bash
climax profile @username | <email>
```
Shows user profile including name, username, email, phone, ID, biography, and status (active if last interaction was within 10 minutes, otherwise disconnected).

### Code Sharing
```bash
climax post create --code <path/to/file.txt>
```
Code files cannot exceed 3MB and are automatically deleted after 2 weeks.

### Image Viewing
The system uses the ansiimage library to display images in the terminal. Otherwise, it downloads images (and code) to the Downloads or Desktop folder.

## Contributing

We welcome contributions! Please see our [CONTRIBUTING.md](CONTRIBUTING.md) file for details on how to get involved.

## License

This project is open source and available under the [MIT License](LICENSE).

## Node System and Synchronization

CliMax supports a distributed node system, allowing users to self-host their own instances while still being part of the larger network. This feature enables greater privacy and control over your data.

### Node Management

You can manage nodes using the following commands:

```bash
climax node add      # Add a new node
climax node remove   # Remove an existing node
climax node list     # List all configured nodes
climax node select   # Select a node for operations
climax node sync     # Synchronize nodes
```

### Node Configuration

Nodes are configured in the `~/.climax/config.json` file. Each node has a name, URL, and token for authentication.

### Synchronization

Node synchronization ensures that data is consistent across all nodes in the network. You can trigger synchronization manually using the `climax node sync` command or the `climax sync` command.

During synchronization:
1. The main node is identified.
2. All other nodes are synchronized with the main node.
3. Data is transferred securely between nodes.

### Self-Hosting

To self-host a CliMax node:
1. Set up a server with the CliMax API.
2. Configure the node in your local CliMax CLI.
3. Use the node management commands to interact with your self-hosted node.

Self-hosting gives you full control over your data while still allowing you to participate in the CliMax network.

## API Documentation

CliMax provides comprehensive API documentation using Swagger UI and Redoc. You can access the documentation through the following endpoints:

- Swagger UI: `http://localhost:3000/api-docs`
- Redoc: `http://localhost:3000/redoc`

These documentation interfaces provide detailed information about all available API endpoints, request/response structures, and authentication requirements.

## Contact

For more information, visit our website or reach out to our support team.

Join CliMax today and experience social networking tailored for developers!
