export class DataError extends Error {
  constructor(message, { code = "DATA_ERROR", cause } = {}) {
    super(message, cause ? { cause } : undefined);
    this.name = "DataError";
    this.code = code;
  }
}

export class DataNotFoundError extends DataError {
  constructor(resource, identifier) {
    super(`Resource "${resource}" not found: ${identifier}`, {
      code: "NOT_FOUND",
    });
    this.name = "DataNotFoundError";
    this.resource = resource;
    this.identifier = identifier;
  }
}

export class InvalidDataError extends DataError {
  constructor(resource, detail, cause) {
    super(`Invalid data in "${resource}": ${detail}`, {
      code: "INVALID_DATA",
      cause,
    });
    this.name = "InvalidDataError";
    this.resource = resource;
  }
}

export class UnsupportedLocaleError extends DataError {
  constructor(locale) {
    super(`Unsupported locale: "${locale}"`, {
      code: "UNSUPPORTED_LOCALE",
    });
    this.name = "UnsupportedLocaleError";
    this.locale = locale;
  }
}

export class MissingTranslationError extends DataError {
  constructor(resource, identifier, locale) {
    super(
      `Missing translation for "${resource}" (${identifier}) in locale "${locale}"`,
      { code: "MISSING_TRANSLATION" },
    );
    this.name = "MissingTranslationError";
    this.resource = resource;
    this.identifier = identifier;
    this.locale = locale;
  }
}
