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
    // this.server = new McpServer({
    //   name: 'MCPServer_custom',
    //   version: '1.0.0',
    // });

    this.server = new McpServer({
      name: 'MCPServer_default',
      version: '1.0.0',
    });

    this.prepareTool();
    this.preparaToolDB();
    this.prepareResoruce();
  }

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
        console.log('MCP tool, Ejecutando suma con:', a, b);
        const output = { result: a + b };
        return {
          content: [{ type: 'text', text: JSON.stringify(output) }],
          structuredContent: output,
        };
      },
    );
  }

  preparaToolDB() {
    this.logger.log('🛠️ Registrando tools...');

    // Tool 1: Buscar productos
    this.server.registerTool(
      'search_equipos',
      {
        title: 'Search Equipos',
        description: 'Busca equipos en la base de datos',
        inputSchema: {
          query: z.string().optional().describe('Término de búsqueda'),
          maxPrice: z.number().optional().describe('Precio máximo por día'),
        },
        outputSchema: {
          equipos: z.array(z.any()),
          count: z.number(),
        },
      },
      async (input: { query?: string; maxPrice?: number }) => {
        try {
          const dato = { ...input };
          console.log('Input recibido en search_equipos:', dato);
          this.logger.log(`🔍 Buscando equipos: ${dato}`);

          const result = await this.mcpTools.findAll({
            query: input.query,
            maxPrice: input.maxPrice,
          });

          // ⭐ Retornar con tipado correcto
          return {
            content: [
              {
                type: 'text' as const,
                text: JSON.stringify(result, (key, value) => {
                  // Convertir Decimal de Prisma a número
                  if (
                    value &&
                    typeof value === 'object' &&
                    value.constructor.name === 'Decimal'
                  ) {
                    return parseFloat(value.toString());
                  }
                  return value;
                }),
              },
            ],
            structuredContent: {
              equipos: result.map((e: any) => ({
                ...e,
                precio_dia:
                  e.precio_dia instanceof Object
                    ? parseFloat(e.precio_dia.toString())
                    : e.precio_dia,
              })),
              count: result.length,
            },
          };
        } catch (error) {
          this.logger.error('Error en search_equipos:', error);
          return {
            content: [
              {
                type: 'text' as const,
                text: `Error: ${error.message}`,
              },
            ],
            isError: true,
          };
        }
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
