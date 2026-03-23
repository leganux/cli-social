#!/usr/bin/env node

import { Command } from 'commander';
import * as readline from 'readline';
import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import terminalImage from 'terminal-image';
import * as os from 'os';
import { API_URL } from './config';
import { loadNodeConfig, addNode, removeNode, getNode, NodeConfig } from './nodeConfig';

const CONFIG_DIR = path.join(os.homedir(), '.climax');
const CONFIG_FILE = path.join(CONFIG_DIR, 'config.json');

const program = new Command();
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function askQuestion(question: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

async function synchronizeNodes() {
  const nodes = loadNodeConfig();
  const mainNode = nodes.find(node => node.name === 'main');
  if (!mainNode) {
    console.error('Main node not found. Please configure a main node first.');
    return;
  }

  for (const node of nodes) {
    if (node.name !== 'main') {
      try {
        console.log(`Synchronizing with node: ${node.name}`);
        const response = await axios.post(`${node.url}/sync`, {}, {
          headers: { 'Authorization': `Bearer ${node.token}` }
        });
        console.log(`Synchronization with ${node.name} completed:`, response.data);
      } catch (error) {
        console.error(`Error synchronizing with ${node.name}:`, error.message);
      }
    }
  }
}

// Ensure config directory exists
if (!fs.existsSync(CONFIG_DIR)) {
  fs.mkdirSync(CONFIG_DIR, { recursive: true });
}

// Load config
let config: { token?: string; currentNode?: string; nodes?: NodeConfig[] } = {};
if (fs.existsSync(CONFIG_FILE)) {
  config = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf-8'));
} else {
  // Initialize with default values
  config = {
    currentNode: API_URL,
    nodes: [{ name: 'default', url: API_URL, token: '' }]
  };
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

// Set up axios instance with authentication
const api = axios.create({
  baseURL: config.currentNode || API_URL,
  headers: {
    'Authorization': `Bearer ${config.token}`
  }
});

// Function to save config
function saveConfig() {
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

program
  .version('1.0.0')
  .description('CliMax - The CLI-based social network for developers');

program
  .command('node')
  .description('Manage nodes')
  .option('--add', 'Add a new node')
  .option('--remove', 'Remove a node')
  .option('--list', 'List all nodes')
  .option('--select', 'Select a node for operations')
  .option('--sync', 'Synchronize nodes')
  .action(async (options) => {
    if (options.add) {
      const name = await askQuestion('Enter node name: ');
      const url = await askQuestion('Enter node URL: ');
      const token = await askQuestion('Enter node token: ');
      config.nodes = addNode({ name, url, token });
      saveConfig();
      console.log(`Node '${name}' added successfully.`);
    } else if (options.remove) {
      const name = await askQuestion('Enter node name to remove: ');
      config.nodes = removeNode(name);
      saveConfig();
      console.log(`Node '${name}' removed successfully.`);
    } else if (options.list) {
      console.log('Configured nodes:');
      config.nodes.forEach(node => console.log(`- ${node.name} (${node.url})`));
    } else if (options.select) {
      console.log('Available nodes:');
      config.nodes.forEach((node, index) => console.log(`${index + 1}. ${node.name} (${node.url})`));
      const selection = await askQuestion('Enter the number of the node to select: ');
      const selectedNode = config.nodes[parseInt(selection) - 1];
      if (selectedNode) {
        config.currentNode = selectedNode.url;
        saveConfig();
        console.log(`Selected node: ${selectedNode.name}`);
        api.defaults.baseURL = selectedNode.url;
      } else {
        console.log('Invalid selection.');
      }
    } else if (options.sync) {
      try {
        await synchronizeNodes();
        console.log('Node synchronization completed successfully.');
      } catch (error) {
        console.error('Error during node synchronization:', error.message);
      }
    } else {
      console.log('Please specify an action: add, remove, list, select, or sync');
    }
  });

program
  .command('register')
  .description('Register a new user')
  .action(async () => {
    const email = await askQuestion('Email: ');
    const password = await askQuestion('Password: ');
    const confirmPassword = await askQuestion('Confirm Password: ');

    if (password !== confirmPassword) {
      console.error('Passwords do not match.');
      rl.close();
      return;
    }

    try {
      const response = await api.post('/auth/register', { email, password });
      console.log('Registration successful:', response.data.message);
      console.log('Please log in with your new credentials.');
    } catch (error) {
      console.error('Registration failed:', error.response?.data?.error || error.message);
    } finally {
      rl.close();
    }
  });

program
  .command('login')
  .description('Log in to CliMax')
  .option('--node <nodename>', 'Specify a node to connect to')
  .action(async (options) => {
    console.log('Logging in...', options.node ? `Node: ${options.node}` : '');
    
    const email = await askQuestion('Email: ');
    const password = await askQuestion('Password: ');

    try {
      const response = await api.post('/auth/login', { email, password });
      config.token = response.data.token;
      saveConfig();
      console.log('Logged in successfully.');
      api.defaults.headers['Authorization'] = `Bearer ${config.token}`;
    } catch (error) {
      console.error('Login failed:', error.response?.data?.error || error.message);
    } finally {
      rl.close();
    }
  });

program
  .command('profile')
  .description('Manage user profile')
  .option('--create', 'Create a new profile')
  .option('--view <identifier>', 'View a profile (username or email)')
  .option('--update', 'Update your profile')
  .action(async (options) => {
    if (options.create) {
      const profileData = await collectProfileData();
      try {
        const response = await api.post('/profile/create', profileData);
        console.log('Profile created successfully:');
        console.log(formatProfile(response.data));
      } catch (error) {
        console.error('Failed to create profile:', error.response?.data?.error || error.message);
      }
    } else if (options.view) {
      try {
        const response = await api.get(`/profile/${options.view}`);
        console.log(formatProfile(response.data));
      } catch (error) {
        console.error('Failed to fetch profile:', error.response?.data?.error || error.message);
      }
    } else if (options.update) {
      console.log('Profile update not yet implemented');
    } else {
      console.log('Please specify an action: --create, --view, or --update');
    }
    rl.close();
  });

program
  .command('post')
  .description('Create, edit, or delete a post')
  .option('--create', 'Create a new post')
  .option('--edit <id>', 'Edit an existing post')
  .option('--delete <id>', 'Delete a post')
  .option('--text <text>', 'Post text content')
  .option('--image <path>', 'Path to image file')
  .option('--code <path>', 'Path to code file')
  .option('--language <lang>', 'Programming language of the code snippet')
  .action(async (options) => {
    try {
      if (options.create) {
        const postData: any = { content: options.text };
        
        if (options.image) {
          const imageBuffer = await fs.promises.readFile(options.image);
          const base64Image = imageBuffer.toString('base64');
          postData.imageData = base64Image;
        }
        
        if (options.code) {
          if (!options.language) {
            console.error('Please specify the programming language using --language');
            return;
          }
          const code = await fs.promises.readFile(options.code, 'utf-8');
          postData.codeSnippet = {
            language: options.language,
            code: code
          };
        }
        
        const response = await api.post('/post/create', postData);
        console.log('Post created successfully:', response.data);
      } else if (options.edit) {
        const postData: any = {};
        if (options.text) postData.content = options.text;
        
        if (options.image) {
          const imageBuffer = await fs.promises.readFile(options.image);
          const base64Image = imageBuffer.toString('base64');
          postData.imageData = base64Image;
        }
        
        if (options.code) {
          if (!options.language) {
            console.error('Please specify the programming language using --language');
            return;
          }
          const code = await fs.promises.readFile(options.code, 'utf-8');
          postData.codeSnippet = {
            language: options.language,
            code: code
          };
        }
        
        const response = await api.put(`/post/${options.edit}`, postData);
        console.log('Post updated successfully:', response.data);
      } else if (options.delete) {
        const response = await api.delete(`/post/${options.delete}`);
        console.log('Post deleted successfully:', response.data);
      } else {
        console.log('Please specify an action: --create, --edit, or --delete');
      }
    } catch (error) {
      console.error('Error managing post:', error.response?.data?.error || error.message);
    }
  });

program
  .command('feed')
  .description('View feed')
  .option('--user <username>', 'View a specific user\'s feed')
  .option('--mine', 'View your own feed')
  .option('--page <number>', 'Page number')
  .action(async (options) => {
    try {
      let endpoint = '/feed';
      if (options.user) {
        endpoint = `/feed/user/${options.user}`;
      } else if (options.mine) {
        endpoint = '/feed/mine';
      }
      
      if (options.page) {
        endpoint += `?page=${options.page}`;
      }

      const response = await api.get(endpoint);
      const posts = response.data;

      for (const post of posts) {
        console.log(`\n--- Post by ${post.author.username} ---`);
        console.log(post.content);
        
        if (post.codeSnippet) {
          console.log(`\nCode Snippet (${post.codeSnippet.language}):`);
          console.log(post.codeSnippet.code);
        }
        
        if (post.imageData) {
          console.log('\nImage:');
          const imageBuffer = Buffer.from(post.imageData, 'base64');
          const image = await terminalImage.buffer(imageBuffer);
          console.log(image);
        }
        
        console.log(`\nCreated at: ${new Date(post.createdAt).toLocaleString()}`);
        console.log('----------------------------\n');
      }
    } catch (error) {
      console.error('Error fetching feed:', error.response?.data?.error || error.message);
    }
  });

program
  .command('sync')
  .description('Synchronize nodes')
  .action(async () => {
    try {
      await synchronizeNodes();
      console.log('Node synchronization completed successfully.');
    } catch (error) {
      console.error('Error during node synchronization:', error.message);
    }
  });

program.parse(process.argv);

if (!process.argv.slice(2).length) {
  program.outputHelp();
}

async function collectProfileData() {
  return new Promise((resolve) => {
    rl.question('Username: ', (username) => {
      rl.question('Name: ', (name) => {
        rl.question('Email: ', (email) => {
          rl.question('Bio: ', (bio) => {
            rl.question('Phone (optional): ', (phone) => {
              resolve({
                username,
                name,
                email,
                bio,
                phone: phone || undefined
              });
            });
          });
        });
      });
    });
  });
}

function formatProfile(user: any): string {
  return `
Username: ${user.username}
Name: ${user.name}
Email: ${user.email}
Bio: ${user.bio}
Phone: ${user.phone || 'Not provided'}
Last Active: ${new Date(user.lastActive).toLocaleString()}
  `.trim();
}

// Test function for node synchronization
async function testNodeSynchronization() {
  console.log('Testing node synchronization...');

  // Add test nodes
  addNode({ name: 'main', url: 'http://localhost:3000', token: 'main-token' });
  addNode({ name: 'node1', url: 'http://localhost:3001', token: 'node1-token' });
  addNode({ name: 'node2', url: 'http://localhost:3002', token: 'node2-token' });

  // Attempt synchronization
  await synchronizeNodes();

  console.log('Node synchronization test completed.');
}

// Uncomment the following line to run the test
// testNodeSynchronization();
