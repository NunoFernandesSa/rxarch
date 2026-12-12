/**
 * Handles errors by logging them to the console and exiting the process with a non-zero code.
 * @param error - The error object to handle.
 */
export function handleError(error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Error : ${message}`);
  process.exitCode = 1;
}
