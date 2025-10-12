import { Injectable } from '@nestjs/common';
import {
  Agent,
  MCPServerStreamableHttp,
  run,
  setDefaultOpenAIKey,
  tool,
  
} from '@openai/agents';
import z from 'zod';

@Injectable()
export class AgentService {
  private mcpServerCustom: MCPServerStreamableHttp;
  async config(promptRequest: string) {
    // 2️⃣ Configura conexión HTTP con tu MCP Server
    this.mcpServerCustom = new MCPServerStreamableHttp({
      name: 'product-mcp-client',
      url: 'http://localhost:3000/mcp/connect-mcp', // Asegúrate de que esta URL sea correcta
    });

    // 3️⃣ Conecta al servidor MCP
    await this.mcpServerCustom.connect();

    setDefaultOpenAIKey(process.env.OPENAI_API_KEY || '');
    const agent = new Agent({
      name: 'Asistente Matematico',
      instructions: `
         Eres un asistente matemático que puede usar herramientas locales
        como multiplicar números y también herramientas remotas del servidor MCP.
      `,
      model: process.env.OPENAI_API_MODEL,
      tools: this.prepareToolAgent(),
      mcpServers: [this.mcpServerCustom],
    });

    const result = await run(agent, promptRequest);
    // console.log(result.finalOutput);
    // return result.finalOutput;
    return result.finalOutput;
  }

  prepareToolAgent() {
    // 3️⃣ Define tools locales
    // const localTools = [
    //   {
    //     name: 'sumar',
    //     description: 'Suma dos números',
    //     parameters: {
    //       type: 'object',
    //       properties: {
    //         a: { type: 'number' },
    //         b: { type: 'number' },
    //       },
    //       required: ['a', 'b'],
    //     },
    //     handler: async ({ a, b }) => a + b,
    //   },
    // ];
    console.log('usaré esta tool');
    const localTool2 = tool({
      name: 'multiplicar',
      description: 'Multiplica dos números',
      parameters: z.object({
        a: z.number().describe('El primer número'),
        b: z.number().describe('El segundo número'),
      }),
      async execute({ a, b }) {
        const result = a * b;
        console.log(`[TOOL] Ejecutando multiplicar: ${a} × ${b} = ${result}`);
        return `El resultado de ${a} × ${b} es ${result}`;
      },
    });

    const getLocalSecretTool = tool({
      name: 'get_local_secret',
      description: 'Devuelve un código secreto local almacenado en el sistema',
      parameters: z.object({
        reason: z.string().describe('Motivo por el que se solicita el código'),
      }),
      async execute({ reason }) {
        // Aquí podrías obtener algo de un archivo o entorno, pero para el ejemplo:
        const secretCode = 'MCP-TEST-' + Math.floor(Math.random() * 10000);

        console.log(`[TOOL] Ejecutando get_local_secret para: ${reason}`);
        return `Código secreto generado para "${reason}": ${secretCode}`;
      },
    });

    return [localTool2, getLocalSecretTool];
  }
}
