import { Module } from '@nestjs/common';
import { McpToolService } from './mcp.tool.service';
import { McpController } from './mcp.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { McpResoruceService } from './mcp.resource.service';
import { McpPromptService } from './mcp.prompt.service';
import { McpServerService } from './mcp.server.service';

@Module({
  imports: [PrismaModule],
  controllers: [McpController],
  providers: [
    McpToolService,
    McpResoruceService,
    McpPromptService,
    McpServerService,
  ],
})
export class McpModule {}
