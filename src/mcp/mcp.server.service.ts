import { McpResoruceService } from './mcp.resource.service';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import z from 'zod';
import { McpToolService } from './mcp.tool.service';
import {
  McpServer,
  ResourceTemplate,
} from '@modelcontextprotocol/sdk/server/mcp.js'; // Asegúrate de que esta ruta sea correcta

export interface ArgumentDefinition {
  name: string;
  description: string;
  required: boolean;
}

export interface PromptDefinition {
  name: string;
  description: string;
  arguments: ArgumentDefinition[];
}

@Injectable()
export class McpServerService implements OnModuleInit {
  private logger = new Logger(McpServerService.name);
  private server: McpServer;
  private isRunning: boolean = false;

  constructor(
    private mcpTools: McpToolService,
    private mcpResoruceService: McpResoruceService,
  ) {}
  onModuleInit() {
    this.logger.log('MCP Server initialized');
    this.server = new McpServer({
      name: 'MCP Server',
      version: '1.0.0',
    });
    this.prepareTool();
    this.prepareResoruce();
  }

  // OnModuleInit() {
  //   this.logger.log('MCP Server initialized');
  //   //crear y configurar el servidor aquí
  //   this.server = new McpServer({
  //     name: 'MCP Server',
  //     version: '1.0.0',
  //   });
  // }

  prepareTool() {
    this.server.registerTool(
      'suma',
      {
        title: 'Suma',
        description: 'suma dos números',
        inputSchema: { a: z.number(), b: z.number() },
        outputSchema: { result: z.number() },
      },
      async ({ a, b }) => {
        const output = { result: a + b };
        return {
          content: [{ type: 'text', text: JSON.stringify(output) }],
          structuredContent: output,
        };
      },
    );
  }

  prepareResoruce() {
    this.server.registerResource(
      'saludar',
      new ResourceTemplate('saludar://{name}', { list: undefined }),
      {
        title: 'Recursos de saludo',
        description: 'Recurso para saludar a una persona por su nombre',
      },
      async (uri, { name }) => ({
        contents: [{ uri: uri.href, text: `Hola, ${name}!` }],
      }),
    );
  }

  getServer() {
    return this.server;
  }
}
