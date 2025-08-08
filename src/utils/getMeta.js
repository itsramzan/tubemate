import { dirname } from "path";
import { fileURLToPath } from "url";

export default function getMeta(metaUrl) {
  const __filename = fileURLToPath(metaUrl);
  const __dirname = dirname(__filename);
  return { __filename, __dirname };
}
