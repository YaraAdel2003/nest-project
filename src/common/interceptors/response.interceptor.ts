import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const start = Date.now();
    const timeExecution = new Date().toISOString();
    const response = context.switchToHttp().getResponse();

    return next.handle().pipe(
      // ✅ Format SUCCESSFUL responses
      map((data) => ({
        message: 'success',
        responseCode: response.statusCode,
        timeExecution, // when the request came in (ISO string)
        duration: `${Date.now() - start}ms`, // how long it took
        data, // the actual payload
      })),

      // ✅ Format ERROR responses
      catchError((err) => {
        const status =
          err instanceof HttpException
            ? err.getStatus()
            : HttpStatus.INTERNAL_SERVER_ERROR;

        // Re-throw as a proper HttpException so NestJS sends the right HTTP status code
        return throwError(
          () =>
            new HttpException(
              {
                error: err.message || 'Internal server error',
                errorCode: status,
                timeExecution,
                duration: `${Date.now() - start}ms`,
                stack:
                  process.env.NODE_ENV !== 'production' ? err.stack : undefined,
                // stack is hidden in production for security
              },
              status,
            ),
        );
      }),
    );
  }
}
