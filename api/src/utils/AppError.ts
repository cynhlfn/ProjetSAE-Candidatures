import { appendFile } from "node:fs";

// on cree cette classe pour pouvoir associer une code (status) a une erreur
export class AppError extends Error {
  public readonly status: number;
  constructor(message: string, status: number = 400) {
    super(message);
    this.status = status;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}
