import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { DataError, InvalidDataError } from "./errors";

const FIXTURES_DIR = path.join(process.cwd(), "public", "data");

/**
 * Backend-agnostic data provider entry point.
 *
 * Current implementation reads local JSON fixtures from `public/data/` directly
 * on the server so static generation and Next.js caching work without HTTP
 * self-fetches. To connect a real API/CMS/database later, replace this module's
 * implementation while keeping exported service signatures intact.
 */
export async function loadCollection(resource) {
  const safeName = String(resource ?? "").replace(/[^a-z0-9-_]/gi, "");
  if (!safeName || safeName !== resource) {
    throw new InvalidDataError(String(resource), "Invalid resource identifier");
  }

  const filePath = path.join(FIXTURES_DIR, `${safeName}.json`);
  let raw;
  try {
    raw = await readFile(filePath, "utf8");
  } catch (err) {
    if (err?.code === "ENOENT") {
      throw new DataError(`Data fixture "${safeName}.json" is missing`, {
        code: "MISSING_DATA",
        cause: err,
      });
    }
    throw new DataError(`Failed to read data fixture "${safeName}.json"`, {
      code: "FETCH_ERROR",
      cause: err,
    });
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    throw new InvalidDataError(safeName, "Malformed JSON", err);
  }

  if (parsed === null || typeof parsed !== "object") {
    throw new InvalidDataError(safeName, "Root value must be an object or array");
  }

  return parsed;
}
