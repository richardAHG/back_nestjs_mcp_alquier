import { Injectable } from '@nestjs/common';
import { CreateMcpDto } from './dto/create-mcp.dto';
import { UpdateMcpDto } from './dto/update-mcp.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import z from 'zod';

export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: any;
  handler: any;
}

@Injectable()
export class McpToolService {
  constructor(private _prismaService: PrismaService) {}

  // Schema para obtener producto por ID
  getProductByIdSchema = z.object({
    equipoId: z.number().describe('ID único del producto'),
  });

  async create(createMcpDto: CreateMcpDto) {
    return await this._prismaService.equipo.findMany();
  }

  async findAll(data: any) {
    const { query, maxPrice } = data;

    const normalizedQuery = query
      ? query
          .normalize('NFD') // Descomponer caracteres acentuados
          .replace(/[\u0300-\u036f]/g, '') // Remover acentos
          .toLowerCase()
      : '';
    console.log('Normalized Query:', normalizedQuery);

    const resultDB = await this._prismaService.equipo.findMany({
      where: {
        // nombre: { contains: query || '' },
        // categoria_id: { contains: category || '' },
        nombre: {
          contains: normalizedQuery || undefined, // Búsqueda de texto
        },
        precio_dia: { lte: maxPrice || undefined },
      },
    });
    console.log('Result DB:', resultDB);
    return resultDB;
  }

  async findOne(args: z.infer<typeof this.getProductByIdSchema>) {
    const equipo = await this._prismaService.equipo.findFirst({
      where: { id: +args.equipoId },
    });

    if (!equipo) {
      return {
        success: false,
        message: 'Equipo no encontrado',
        data: null,
      };
    }

    return {
      success: true,
      data: equipo,
      message: 'Producto encontrado',
    };
  }

  update(id: number, updateMcpDto: UpdateMcpDto) {
    return `This action updates a #${id} mcp`;
  }

  remove(id: number) {
    return `This action removes a #${id} mcp`;
  }

  // Definir las tools

  getToolDefinitions(): ToolDefinition[] {
    return [
      {
        name: 'get_equipo_by_id',
        description:
          'Obtiene un equipo por su ID. El ID debe ser un número entero.',
        inputSchema: this.getProductByIdSchema,
        handler: this.findOne.bind(this),
      },
    ];
  }
}
