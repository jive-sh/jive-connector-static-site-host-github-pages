import { defineApp } from "convex/server";
import { v } from "convex/values";
import pages from "jive-connector-static-site-host-github-pages/convex.config.js";

const app = defineApp({ env: { CONNECTION_KEY: v.optional(v.string()) } });
app.use(pages, { env: { CONNECTION_KEY: app.env.CONNECTION_KEY } });
export default app;
