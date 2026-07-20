export class RemitaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RemitaError";
  }
}

export class ValidationError extends RemitaError {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

export class ScriptLoadError extends RemitaError {
  constructor(message: string) {
    super(message);
    this.name = "ScriptLoadError";
  }
}

export class EngineError extends RemitaError {
  constructor(message: string) {
    super(message);
    this.name = "EngineError";
  }
}
