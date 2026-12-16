import { ConflictError } from "./conflict-error.js";

export class FolderContentError extends ConflictError {
  constructor() {
    super("A folder has no content.");
  }
}
