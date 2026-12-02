import { defineSchema } from "convex/server";
import { connectionTables, deviceSignInTable } from "jive-abstract-connector";
export default defineSchema({ ...connectionTables, deviceSignIns: deviceSignInTable });
