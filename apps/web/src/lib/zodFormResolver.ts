import { zodResolver } from "@hookform/resolvers/zod"
import type { FieldValues, Resolver } from "react-hook-form"
import type { z } from "zod"

/**
 * `zodResolver` for forms typed on the schema's *output* (`useForm<z.infer<typeof schema>>`).
 *
 * @hookform/resolvers 5 types the resolver on the schema's *input*, which differs
 * from the output wherever a schema coerces, preprocesses, defaults or transforms,
 * so it no longer lines up with a form's field type. This restores the typing the
 * forms had with resolvers 4. Runtime behaviour is exactly `zodResolver`'s.
 */
export function zodFormResolver<S extends z.ZodType<FieldValues, FieldValues>>(
  schema: S,
): Resolver<z.output<S>> {
  return zodResolver(schema) as unknown as Resolver<z.output<S>>
}
