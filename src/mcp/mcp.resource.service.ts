import { Injectable } from '@nestjs/common';
import { CreateMcpDto } from './dto/create-mcp.dto';
import { UpdateMcpDto } from './dto/update-mcp.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import z from 'zod';

export interface ResourceDefinition {
  uri: string;
  name: string;
  description: string;
  mimeType: string;
}

@Injectable()
export class McpResoruceService {
  constructor(private _prismaService: PrismaService) {}

  // Schema para obtener producto por ID
  getProductByIdSchema = z.object({
    equipoId: z.number().describe('ID único del producto'),
  });

  async create(createMcpDto: CreateMcpDto) {
    return await this._prismaService.equipo.findMany();
  }

  async findAll() {
    const data = await this._prismaService.categoria_equipo.findMany();
    return {
      uri: 'product://categories',
      mimeType: 'application/json',
      text: JSON.stringify(
        {
          categories: data,
          count: data.length,
        },
        null,
        2,
      ),
    };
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

  getResourceDefinitions(): ResourceDefinition[] {
    return [
      {
        uri: 'product://categories',
        name: 'Categorías',
        description: 'Lista de todas las categorías de productos disponibles',
        mimeType: 'application/json',
      },
    ];
  }

  //Handler para resolver cualquier URI de recurso

  async resolveResource(uri: string): Promise<any> {
    if (uri === 'product://categories') {
      return this.findAll();
    }
    throw new Error(`Recurso no encontrado: ${uri}`);
  }
}
