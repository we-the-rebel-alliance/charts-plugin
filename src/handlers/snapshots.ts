/**
 * The answer schemas shared by the snapshot reads: the contract's list, table and record outputs, each inside the
 * snapshot envelope `{ data, asOf, trust }` the read fence validates.
 */

const cell = { type: ["string", "number", "boolean", "null"] } as const

export const SNAPSHOT_INPUT = { type: "object", properties: {}, additionalProperties: false } as const

export const LIST_OUTPUT = {
  type: "object",
  properties: {
    data: {
      type: "object",
      properties: {
        items: {
          type: "array",
          maxItems: 50,
          items: {
            type: "object",
            properties: { id: { type: "string", maxLength: 128 }, text: { type: "string", maxLength: 200 }, done: { type: "boolean" }, note: { type: "string", maxLength: 200 }, due: { type: "string" } },
            required: ["id", "text"],
            additionalProperties: false,
          },
        },
        editable: { type: "boolean" },
      },
      required: ["items", "editable"],
      additionalProperties: false,
    },
    asOf: { type: "string" },
    trust: { const: "untrusted" },
  },
  required: ["data", "asOf", "trust"],
  additionalProperties: false,
} as const

export const TABLE_OUTPUT = {
  type: "object",
  properties: {
    data: {
      type: "object",
      properties: {
        columns: {
          type: "array",
          minItems: 1,
          maxItems: 32,
          items: {
            type: "object",
            properties: { key: { type: "string", minLength: 1 }, label: { type: "string", maxLength: 40 } },
            required: ["key", "label"],
            additionalProperties: false,
          },
        },
        rows: { type: "array", maxItems: 500, items: { type: "object", additionalProperties: cell } },
        asOf: { type: "string" },
        rowCount: { type: "integer", minimum: 0 },
        truncated: { type: "boolean" },
      },
      required: ["columns", "rows", "asOf", "rowCount", "truncated"],
      additionalProperties: false,
    },
    asOf: { type: "string" },
    trust: { const: "untrusted" },
  },
  required: ["data", "asOf", "trust"],
  additionalProperties: false,
} as const

export const RECORD_OUTPUT = {
  type: "object",
  properties: {
    data: {
      type: "object",
      properties: {
        title: { type: "string", maxLength: 120 },
        fields: {
          type: "array",
          minItems: 1,
          maxItems: 24,
          items: {
            type: "object",
            properties: { label: { type: "string", maxLength: 60 }, value: { type: "string", maxLength: 400 } },
            required: ["label", "value"],
            additionalProperties: false,
          },
        },
      },
      required: ["title", "fields"],
      additionalProperties: false,
    },
    asOf: { type: "string" },
    trust: { const: "untrusted" },
  },
  required: ["data", "asOf", "trust"],
  additionalProperties: false,
} as const

/** Cut a value to the maximum length without splitting a UTF-16 surrogate pair when one sits at the edge. */
export function clip(value: string, max: number): string {
  if (value.length <= max) return value
  const cut = value.slice(0, max)
  const last = cut.charCodeAt(cut.length - 1)
  return last >= 0xd800 && last <= 0xdbff ? cut.slice(0, -1) : cut
}
