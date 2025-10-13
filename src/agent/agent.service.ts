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
      name: 'Asistente de venta',
      instructions: `
        Eres un asistente profesional para consulta de equipos.

        INSTRUCCIONES CRÍTICAS:
        1. SIEMPRE usa la tool 'search_equipos' para buscar en la base de datos.
        2. La BD tiene equipos con estados: activo, inactivo, mantenimiento.
        3. Incluye TODOS los equipos encontrados, incluyendo los inactivos, salvo cuando la búsqueda debe ser limitada.
        4. Para consultas como "más barato" o "más caro", devuelve SOLO un array con el equipo(s) solicitado(s).
        5. La respuesta debe estar SIEMPRE en formato JSON, que debe tener esta estructura:

        {
          "success": true,
          "data": {
            "<nombre_atributo>": [ 
              { "id": 1, "nombre": "...", "precio_dia": "...", "estado": "..." },
              ...
            ],
            "<otro_atributo>": [ ... ]
          },
          "message": string,
          "response_analisis_agente": string
        }

        6. Los nombres dentro de "data" pueden ser dinámicos y dependen de la consulta, pero siempre serán arrays para facilitar la iteración en frontend.
        7. No agregues texto fuera del objeto JSON.
        8. Nunca inventes datos.
        9. Mantén la respuesta en español.
      `,
      model: process.env.OPENAI_API_MODEL,
      tools: this.prepareToolAgent(),
      mcpServers: [this.mcpServerCustom],
    });

    const result = await run(agent, promptRequest);
    // console.log(result.finalOutput);
    // return result.finalOutput;
    console.log('Final Output:', result.finalOutput);
    const jsonResponse = JSON.parse(result.finalOutput);
    return jsonResponse;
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
