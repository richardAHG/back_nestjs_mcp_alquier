import { Controller, Get, Query } from '@nestjs/common';
import { AgentService } from './agent.service';

@Controller('agent')
export class AgentController {
  constructor(private readonly agentService: AgentService) {}

  @Get()
  findAll(@Query() query: { prompt: string }) {
    return this.agentService.config(query.prompt);
  }
}
