import { Controller, Post, Body, Req, Res } from '@nestjs/common';
import { McpToolService } from './mcp.tool.service';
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

  @Post('connect-mcp')
  async findTest(@Body() body: any, @Req() req: Request, @Res() res: Response) {
    //TODO: para probar desde postman, se debe agregar en los headers este valor
    // Accept": application/json, text/event-stream
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });

    res.on('close', () => {
      transport.close();
    });

    const server = this.mcpSeverService.getServer();
    await server.connect(transport);
    try {
      // 🚨 Aseguramos que el body sea un JSON válido con jsonrpc 2.0
      if (!req.body || !req.body.jsonrpc) {
        return res.status(400).json({
          error:
            'Invalid JSON-RPC request: expected {"jsonrpc": "2.0", "method": "..."}',
        });
      }
      // console.log('[MCP] Incoming request:', req.body);
      console.log('[MCP] Incoming request22:', body);
      await transport.handleRequest(req, res, body);
    } catch (error) {
      console.error('[MCP] Error in handleRequest:', error);
      if (!res.headersSent) {
        res.status(500).json({ error: error.message });
      }
    }
  }
}
