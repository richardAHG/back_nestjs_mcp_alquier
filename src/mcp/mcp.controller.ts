import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { McpToolService } from './mcp.tool.service';
import { CreateMcpDto } from './dto/create-mcp.dto';
import { UpdateMcpDto } from './dto/update-mcp.dto';
import { ConfigService } from '@nestjs/config';

@Controller('mcp')
export class McpController {
  constructor(
    private readonly mcpService: McpToolService,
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

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.mcpService.findOne(+id);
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
