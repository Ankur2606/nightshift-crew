import { z } from "zod";

export const noteInput = z.object({
  title: z.string().min(1).max(120),
  body: z.string().max(4000).default(""),
  tags: z.array(z.string().min(1).max(24)).max(8).default([])
});

export const notePatch = noteInput.partial().refine((value) => Object.keys(value).length > 0, {
  message: "a patch needs at least one field"
});

export function parseOrThrow(schema, value) {
  const result = schema.safeParse(value);
  if (!result.success) {
    const error = new Error(result.error.issues.map((issue) => issue.message).join("; "));
    error.status = 400;
    throw error;
  }
  return result.data;
}
