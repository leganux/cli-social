import fs from 'fs';
import path from 'path';

interface NodeConfig {
  name: string;
  url: string;
  token: string;
}

const CONFIG_FILE = path.join(__dirname, '../../../.climax/config.json');

function loadNodeConfig(): NodeConfig[] {
  if (!fs.existsSync(CONFIG_FILE)) {
    return [];
  }

  const config = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf-8'));
  return config.nodes || [];
}

function saveNodeConfig(nodes: NodeConfig[]): void {
  const config = fs.existsSync(CONFIG_FILE)
    ? JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf-8'))
    : {};

  config.nodes = nodes;
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

function addNode(node: NodeConfig): void {
  const nodes = loadNodeConfig();
  nodes.push(node);
  saveNodeConfig(nodes);
}

function removeNode(name: string): void {
  const nodes = loadNodeConfig();
  const updatedNodes = nodes.filter(node => node.name !== name);
  saveNodeConfig(updatedNodes);
}

function getNode(name: string): NodeConfig | undefined {
  const nodes = loadNodeConfig();
  return nodes.find(node => node.name === name);
}

export { NodeConfig, loadNodeConfig, addNode, removeNode, getNode };
