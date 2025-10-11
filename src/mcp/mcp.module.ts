import { Module } from '@nestjs/common';
import { McpToolService } from './mcp.tool.service';
import { McpController } from './mcp.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [McpController],
  providers: [McpToolService],
})
export class McpModule {}
