import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import type { Locale } from './seo';
import { withLocale } from './site';
import { toolRowsEn, toolRowsZh } from './source';

export type JsonSchema = {
  type?: string | string[];
  description?: string;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  items?: JsonSchema | JsonSchema[];
  enum?: unknown[];
  const?: unknown;
  default?: unknown;
  oneOf?: JsonSchema[];
  anyOf?: JsonSchema[];
  format?: string;
  pattern?: string;
  minimum?: number;
  maximum?: number;
  exclusiveMinimum?: number;
  exclusiveMaximum?: number;
  minLength?: number;
  maxLength?: number;
  minItems?: number;
  maxItems?: number;
  additionalProperties?: boolean | JsonSchema;
};

export type ReferenceTool = {
  name: string;
  description: string;
  summary: string;
  summaryZh: string;
  summaryEn: string;
  inputSchema: JsonSchema;
};

type Catalog = {
  version: string;
  tools: ReferenceTool[];
};

let catalog: Promise<Catalog> | undefined;

export function toolPath(name: string, lang: Locale = 'zh-CN') {
  return withLocale(`docs/tool/${encodeURIComponent(name)}.html`, lang);
}

export function getCatalog() {
  catalog ??= readCatalog();
  return catalog;
}

async function readCatalog(): Promise<Catalog> {
  const serverPath = ['../visual-studio-2015-mcp', 'visual-studio-2015-mcp']
    .map((directory) => resolve(directory, 'src/server.mjs'))
    .find((candidate) => existsSync(candidate));
  if (!serverPath) throw new Error('Cannot locate the VS2015 MCP service from the website checkout.');

  const descriptionsZh = new Map<string, string>();
  for (const { names, description } of toolRowsZh) {
    for (const name of names) descriptionsZh.set(name, description);
  }
  const descriptionsEn = new Map<string, string>();
  for (const { names, description } of toolRowsEn) {
    for (const name of names) descriptionsEn.set(name, description);
  }

  const client = new Client({ name: 'vs2015-website', version: '1.0.0' });
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [serverPath],
    cwd: dirname(dirname(serverPath)),
    stderr: 'inherit',
  });

  try {
    await client.connect(transport, { timeout: 15000 });
    const version = client.getServerVersion()?.version;
    const tools = new Map<string, ReferenceTool>();
    const visited = new Set<string>();
    let cursor: string | undefined;
    do {
      const page = await client.listTools(cursor ? { cursor } : {}, { timeout: 15000 });
      for (const tool of page.tools) {
        if (tools.has(tool.name)) throw new Error(`Duplicate MCP tool name: ${tool.name}`);
        const description = tool.description ?? '';
        const summaryZh = descriptionsZh.get(tool.name) ?? description;
        const summaryEn = descriptionsEn.get(tool.name) ?? description;
        tools.set(tool.name, {
          name: tool.name,
          description,
          summary: summaryZh,
          summaryZh,
          summaryEn,
          inputSchema: tool.inputSchema as JsonSchema,
        });
      }
      cursor = page.nextCursor;
      if (cursor) {
        if (visited.has(cursor)) throw new Error('MCP tool pagination repeated a cursor.');
        visited.add(cursor);
      }
    } while (cursor);

    if (!version || !tools.size) throw new Error('The MCP service returned an incomplete tool catalog.');
    return {
      version,
      tools: [...tools.values()].sort((left, right) => left.name.localeCompare(right.name, 'en')),
    };
  } finally {
    await client.close();
  }
}

export function parameterGroups(schema: JsonSchema, lang: Locale = 'zh-CN') {
  const variants = schema.oneOf ?? schema.anyOf;
  if (!variants?.length) return [{ label: '', schema }];

  const discriminator = Object.keys(variants[0].properties ?? {}).find((name) =>
    variants.every((variant) => Object.hasOwn(variant.properties?.[name] ?? {}, 'const')),
  );

  return variants.map((variant, index) => ({
    label: discriminator
      ? `${discriminator} = ${JSON.stringify(variant.properties?.[discriminator].const)}`
      : lang === 'en'
        ? `Variant ${index + 1}`
        : `变体 ${index + 1}`,
    schema: variant,
  }));
}

export function schemaType(schema: JsonSchema, lang: Locale = 'zh-CN'): string {
  const choices = schema.oneOf ?? schema.anyOf;
  if (choices?.length) return choices.map((choice) => schemaType(choice, lang)).join(' | ');
  if (Array.isArray(schema.type)) return schema.type.join(' | ');
  if (schema.type === 'array' && schema.items && !Array.isArray(schema.items)) {
    const itemType = schemaType(schema.items, lang);
    return itemType.includes(' | ') ? `(${itemType})[]` : `${itemType}[]`;
  }
  return schema.type ?? (lang === 'en' ? 'any' : '任意');
}

export function schemaLimits(schema: JsonSchema, lang: Locale = 'zh-CN') {
  const limits: string[] = [];
  const isEn = lang === 'en';
  if (Object.hasOwn(schema, 'const')) limits.push(`${isEn ? 'const' : '固定值'} ${JSON.stringify(schema.const)}`);
  if (schema.enum) limits.push(`${isEn ? 'enum' : '可选值'} ${schema.enum.map((value) => JSON.stringify(value)).join(isEn ? ', ' : '、')}`);
  if (schema.format) limits.push(`${isEn ? 'format' : '格式'} ${schema.format}`);
  if (schema.pattern) limits.push(`${isEn ? 'pattern' : '匹配'} ${schema.pattern}`);
  if (schema.minimum !== undefined) limits.push(`${isEn ? 'min' : '最小值'} ${schema.minimum}`);
  if (schema.maximum !== undefined) limits.push(`${isEn ? 'max' : '最大值'} ${schema.maximum}`);
  if (schema.exclusiveMinimum !== undefined) limits.push(`${isEn ? '>' : '大于'} ${schema.exclusiveMinimum}`);
  if (schema.exclusiveMaximum !== undefined) limits.push(`${isEn ? '<' : '小于'} ${schema.exclusiveMaximum}`);
  if (schema.minLength !== undefined) limits.push(isEn ? `minLength ${schema.minLength}` : `最短 ${schema.minLength} 字符`);
  if (schema.maxLength !== undefined) limits.push(isEn ? `maxLength ${schema.maxLength}` : `最长 ${schema.maxLength} 字符`);
  if (schema.minItems !== undefined) limits.push(isEn ? `minItems ${schema.minItems}` : `至少 ${schema.minItems} 项`);
  if (schema.maxItems !== undefined) limits.push(isEn ? `maxItems ${schema.maxItems}` : `最多 ${schema.maxItems} 项`);
  return limits;
}
