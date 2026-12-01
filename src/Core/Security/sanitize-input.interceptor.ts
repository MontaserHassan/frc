/* eslint-disable prettier/prettier */
import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { Observable } from 'rxjs';

import { sanitizeInput } from './sanitize.util';
import { SKIP_SANITIZE_KEY } from './skip-sanitize.decorator';



/**
 * Global: runs before pipes, so ValidationPipe and every @Body/@Query/@Param see the cleaned values.
 */
@Injectable()
export default class SanitizeInputInterceptor implements NestInterceptor {

    constructor(private readonly reflector: Reflector) { };

    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        if (context.getType() !== 'http') return next.handle();
        const skip = this.reflector.getAllAndOverride<boolean>(SKIP_SANITIZE_KEY, [context.getHandler(), context.getClass()]);
        if (skip) return next.handle();

        const request = context.switchToHttp().getRequest<Request>();
        if (request.body && typeof request.body === 'object') request.body = sanitizeInput(request.body);
        if (request.params) request.params = sanitizeInput(request.params);
        // Express 5: req.query is a getter that re-parses the url on each access, so it must be redefined
        Object.defineProperty(request, 'query', { value: sanitizeInput(request.query), writable: true, configurable: true, enumerable: true });
        return next.handle();
    };

};
