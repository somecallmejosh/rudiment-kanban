import "server-only";
import { drizzle } from "drizzle-orm/netlify-db";
import * as schema from "./schema";

const create = () => drizzle({ schema });
type Db = ReturnType<typeof create>;
let instance: Db | undefined;

/**
 * One client per server instance (never per request, to avoid exhausting connections),
 * created on first use so `next build` can import this module without NETLIFY_DB_URL.
 */
export const db = new Proxy({} as Db, {
  get(_target, prop) {
    instance ??= create();
    const value = Reflect.get(instance, prop, instance);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});
export { schema };
