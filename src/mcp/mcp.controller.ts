import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
  Res,
} from '@nestjs/common';
import { McpToolService } from './mcp.tool.service';
import { CreateMcpDto } from './dto/create-mcp.dto';
import { UpdateMcpDto } from './dto/update-mcp.dto';
import { ConfigService } from '@nestjs/config';
import { McpServerService } from './mcp.server.service';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { Request, Response } from 'express';

@Controller('mcp')
export class McpController {
  constructor(
    private readonly mcpService: McpToolService,
    private readonly mcpSeverService: McpServerService,
    private _config: ConfigService,
  ) {
    console.log('MCP Service URL:', this._config.get('DATABASE_URL'));
  }

  @Post()
  create(@Body() createMcpDto: CreateMcpDto) {
    return this.mcpService.create(createMcpDto);
  }

  @Get()
  findAll() {
    return this.mcpService.findAll();
  }

  @Get('test')
  async findTest(@Req() req: Request, @Res() res: Response) {
    //TODO: para probar desde postman, se debe agregar en los headers este valor
    // Accept": text/event-stream
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });

    res.on('close', () => {
      transport.close();
    });

    const server = this.mcpSeverService.getServer();
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
    return 'response test';
  }

  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.mcpService.findOne({ equipoId: id });
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateMcpDto: UpdateMcpDto) {
    return this.mcpService.update(+id, updateMcpDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.mcpService.remove(+id);
  }
}
