export class DomainException extends Error {
  code: string;
  constructor(message: string, code: string = 'DOMAIN_ERROR') {
    super(message);
    this.name = 'DomainException';
    this.code = code;
  }
}

export class ValidationException extends DomainException {
  constructor(message: string) {
    super(message, 'VALIDATION_ERROR');
    this.name = 'ValidationException';
  }
}

export class NotFoundException extends DomainException {
  constructor(resource: string) {
    super(`${resource} não encontrado`, 'NOT_FOUND');
    this.name = 'NotFoundException';
  }
}

export class AuthenticationException extends DomainException {
  constructor(message: string = 'Autenticação falhou') {
    super(message, 'AUTHENTICATION_ERROR');
    this.name = 'AuthenticationException';
  }
}

export class AuthorizationException extends DomainException {
  constructor(message: string = 'Acesso negado') {
    super(message, 'AUTHORIZATION_ERROR');
    this.name = 'AuthorizationException';
  }
}

export class ConflictException extends DomainException {
  constructor(message: string = 'Conflito detectado') {
    super(message, 'CONFLICT_ERROR');
    this.name = 'ConflictException';
  }
}

export class InternalException extends DomainException {
  constructor(message: string = 'Erro interno do servidor') {
    super(message, 'INTERNAL_ERROR');
    this.name = 'InternalException';
  }
}
