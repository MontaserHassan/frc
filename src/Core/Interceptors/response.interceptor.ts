/* eslint-disable prettier/prettier */
import { Injectable, NestInterceptor, ExecutionContext, CallHandler, HttpStatus, } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Request, Response } from 'express';
import { I18nContext } from 'nestjs-i18n';

import type { ResponseInterface } from 'src/Core/Interfaces/response.interface';
import { formatDate } from 'src/Core/helpers/helper-functions.helper';



@Injectable()
export default class ResponseInterceptor implements NestInterceptor {

    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const ctx = context.switchToHttp();
        const request = ctx.getRequest<Request>();
        const response = ctx.getResponse<Response>();
        const i18n = I18nContext.current(context);

        return next.handle().pipe(
            map((responseValue: ResponseInterface) => {
                if (response.headersSent) return responseValue;
                const responseCode = responseValue?.responseCode || HttpStatus.OK;
                const successResponse = {
                    path: request.url,
                    method: request.method,
                    status: 'success',
                    appName: process.env.APP_NAME,
                    previewTimestamp: formatDate(new Date()),
                    currentTimeStamp: new Date(),
                    responseCode: responseCode,
                    responseMessage: responseValue?.responseMessage
                        ? i18n?.t(responseValue.responseMessage, { args: responseValue?.responseMessageParams })
                        : responseValue?.responseMessage,
                    data: responseValue?.data,
                };
                response.status(responseCode);
                return successResponse;
            }),
        );
    };

};
