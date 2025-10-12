import { Injectable } from '@nestjs/common';
import z from 'zod';

export interface ArgumentDefinition {
  name: string;
  description: string;
  required: boolean;
}

export interface PromptDefinition {
  name: string;
  description: string;
  arguments: ArgumentDefinition[];
}

@Injectable()
export class McpPromptService {
  /**
   * Schema para el prompt de recomendación de productos
   */
  recommendProductSchema = z.object({
    budget: z.number().describe('Presupuesto máximo del cliente'),
    category: z.string().optional().describe('Categoría de interés'),
    preferences: z
      .string()
      .optional()
      .describe('Preferencias adicionales del cliente'),
  });

  // Schema para obtener producto por ID
  getProductByIdSchema = z.object({
    equipoId: z.number().describe('ID único del producto'),
  });

  /**
   * PROMPT 1: Recomendar productos
   */
  getRecommendationPrompt(args: z.infer<typeof this.recommendProductSchema>) {
    const { budget, category, preferences } = args;

    let prompt = `Eres un asistente de ventas experto. Un cliente tiene un presupuesto de $${budget}`;

    if (category) {
      prompt += ` y está interesado en productos de la categoría "${category}"`;
    }

    if (preferences) {
      prompt += `. Sus preferencias adicionales son: ${preferences}`;
    }

    prompt += `\n\nTu tarea es:
1. Usar la tool 'search_products' para buscar productos dentro del presupuesto
2. Analizar las opciones disponibles
3. Recomendar los 3 mejores productos explicando por qué son buenas opciones
4. Verificar disponibilidad usando 'check_availability'
5. Presentar alternativas si los productos no están disponibles

Sé amable, profesional y enfócate en las necesidades del cliente.`;

    return {
      name: 'recommend_products',
      description: 'Genera recomendaciones personalizadas de productos',
      arguments: [
        {
          name: 'budget',
          description: 'Presupuesto del cliente',
          required: true,
        },
        { name: 'category', description: 'Categoría deseada', required: false },
        {
          name: 'preferences',
          description: 'Preferencias adicionales',
          required: false,
        },
      ],
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: prompt,
          },
        },
      ],
    };
  }

  // Lista todos los prompts disponibles

  getPromptDefinitions(): PromptDefinition[] {
    return [
      {
        name: 'recommend_products',
        description:
          'Genera recomendaciones personalizadas basadas en presupuesto y preferencias',
        arguments: [
          {
            name: 'budget',
            description: 'Presupuesto del cliente',
            required: true,
          },
          {
            name: 'category',
            description: 'Categoría deseada',
            required: false,
          },
          {
            name: 'preferences',
            description: 'Preferencias adicionales',
            required: false,
          },
        ],
      },
    ];
  }

  //Resolver un prompt específico

  async resolveprompt(name: string, args: any): Promise<any> {
    switch (name) {
      case 'recommend_products':
        return this.getRecommendationPrompt(args);
    }
  }
}
