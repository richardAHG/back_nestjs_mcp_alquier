import { Injectable } from '@nestjs/common';
import { Agent, run, setDefaultOpenAIKey } from '@openai/agents';

@Injectable()
export class AgentService {
  async config(promptRequest: string) {
    setDefaultOpenAIKey(process.env.OPENAI_API_KEY || '');
    const agent = new Agent({
      name: 'Asistente Inteligente',
      instructions: `
        Eres un asistente útil que puede usar herramientas locales
        y también conectarse al MCP Server si es necesario.
      `,
      model: process.env.OPENAI_API_MODEL,
    });

    const result = await run(agent, promptRequest);
    // console.log(result.finalOutput);
    // return result.finalOutput;
    return result.finalOutput;
  }
}
