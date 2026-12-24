import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default {
  root: __dirname,
  resolve: {
    alias: {
      three: path.resolve(__dirname, "../client/node_modules/three"),
    },
  },
  test: {
    include: ["avatar.test.js"],
  },
};
