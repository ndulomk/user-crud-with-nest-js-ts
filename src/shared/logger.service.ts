// src/shared/logger.service.ts
import { Injectable, LoggerService } from '@nestjs/common';
import * as winston from 'winston';
import { format, transports } from 'winston';
import * as chalk from 'chalk';

@Injectable()
export class CustomLoggerService implements LoggerService {
  private logger: winston.Logger;

  constructor() {
    // Definir cores customizadas para os níveis
    winston.addColors({
      error: 'red',
      warn: 'yellow',
      info: 'green',
      debug: 'blue',
      verbose: 'magenta'
    });

    this.logger = winston.createLogger({
      level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
      format: format.combine(
        format.timestamp({ format: 'MM/DD/YYYY, HH:mm:ss' }),
        format.errors({ stack: true }),
        format.splat(),
        format.json()
      ),
      defaultMeta: { service: 'nestjs-app' },
      transports: [
        // Console transport com formatação colorida
        new transports.Console({
          format: format.combine(
            format.colorize({ all: true }),
            format.timestamp({ format: 'MM/DD/YYYY, HH:mm:ss' }),
            format.printf(({ timestamp, level, message, context, ms, trace, stack }) => {
              const pid = process.pid;
              const contextStr = context ? chalk.cyan(`[${context}] `) : '';
              const msStr = ms ? chalk.gray(` +${ms}`) : '';
              const traceStr = trace || stack ? `\n${chalk.red(trace || stack)}` : '';
              
              // Adicionar emoji para cada nível (opcional)
              // const levelEmoji = this.getLevelEmoji(level);
              
              return `${chalk.gray(`[Nest] ${pid} -`)} ${chalk.gray(timestamp)} ${level} ${contextStr}${message}${msStr}${traceStr}`;
            })
          )
        }),
        
        // File transport para erros (sem cores)
        new transports.File({
          filename: 'logs/error.log',
          level: 'error',
          format: format.combine(
            format.timestamp(),
            format.errors({ stack: true }),
            format.json()
          ),
        }),
        
        // File transport para todos os logs (sem cores)
        new transports.File({
          filename: 'logs/combined.log',
          format: format.combine(
            format.timestamp(),
            format.errors({ stack: true }),
            format.json()
          ),
        }),
      ],
    });
  }

  // private getLevelEmoji(level: string): string {
  //   const emojis: { [key: string]: string } = {
  //     error: '❌',
  //     warn: '⚠️',
  //     info: '✅',
  //     debug: '🐛',
  //     verbose: '📝'
  //   };
    
  //   // Remover as cores ANSI do level para pegar apenas o texto
  //   const cleanLevel = level.replace(/\u001b\[[0-9;]*m/g, '').toLowerCase();
  //   return emojis[cleanLevel] || '📄';
  // }

  log(message: string, context?: string) {
    this.logger.info(message, { context });
  }

  error(message: string, trace?: string, context?: string) {
    this.logger.error(message, { trace, context });
  }

  warn(message: string, context?: string) {
    this.logger.warn(message, { context });
  }

  debug(message: string, context?: string) {
    this.logger.debug(message, { context });
  }

  verbose(message: string, context?: string) {
    this.logger.verbose(message, { context });
  }

  // Métodos adicionais para logs mais específicos
  success(message: string, context?: string) {
    this.logger.info(chalk.green(`✨ ${message}`), { context });
  }

  http(message: string, context?: string) {
    this.logger.info(chalk.blue(`🌐 ${message}`), { context });
  }

  database(message: string, context?: string) {
    this.logger.info(chalk.magenta(`🗄️ ${message}`), { context });
  }
}

// Versão alternativa sem chalk (usando apenas winston colors)
@Injectable()
export class SimpleColorLoggerService implements LoggerService {
  private logger: winston.Logger;

  constructor() {
    // Cores customizadas para winston
    winston.addColors({
      error: 'bold red',
      warn: 'bold yellow',
      info: 'bold green',
      debug: 'bold blue',
      verbose: 'bold magenta',
    });

    this.logger = winston.createLogger({
      level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
      format: format.combine(
        format.timestamp({ format: 'MM/DD/YYYY, HH:mm:ss' }),
        format.errors({ stack: true })
      ),
      transports: [
        new transports.Console({
          format: format.combine(
            format.colorize({ all: false, level: true, message: false }),
            format.timestamp({ format: 'MM/DD/YYYY, HH:mm:ss' }),
            format.printf(({ timestamp, level, message, context, ms, trace }) => {
              const pid = process.pid;
                const contextStr = context
                  ? `\x1b[36m[${context as string}]\x1b[0m `
                  : ''; // Cyan
              const msStr = ms ? `\x1b[90m +${ms as string}\x1b[0m` : ''; // Gray
                const traceStr = trace
                  ? `\n\x1b[31m${trace as string}\x1b[0m`
                  : ''; // Red
                return `\x1b[90m[Nest] ${pid} -\x1b[0m \x1b[90m${timestamp as string}\x1b[0m ${level} ${contextStr}${message as string}${msStr}${traceStr}`;
            })
            ),
        }),
        
        new transports.File({
          filename: 'logs/error.log',
          level: 'error',
          format: format.combine(format.timestamp(), format.json()),
        }),
        
        new transports.File({
          filename: 'logs/combined.log',
          format: format.combine(format.timestamp(), format.json()),
        }),
      ],
    });
  }

  log(message: string, context?: string) {
    this.logger.info(message, { context });
  }

  error(message: string, trace?: string, context?: string) {
    this.logger.error(message, { trace, context });
  }

  warn(message: string, context?: string) {
    this.logger.warn(message, { context });
  }

  debug(message: string, context?: string) {
    this.logger.debug(message, { context });
  }

  verbose(message: string, context?: string) {
    this.logger.verbose(message, { context });
  }
}