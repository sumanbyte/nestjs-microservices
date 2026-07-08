import {
    ArgumentsHost,
    Catch,
    HttpException,
    HttpStatus,
} from "@nestjs/common";
import { BaseRpcExceptionFilter, RpcException } from "@nestjs/microservices";
import { Observable } from "rxjs";
import { RpcErrorCode, RpcErrorPayload } from "./rpc-types";

@Catch()
export class RpcExceptionFilter extends BaseRpcExceptionFilter {
    catch(exception: unknown, host: ArgumentsHost): Observable<any> {
        if (exception instanceof RpcException) {
            return super.catch(exception, host);
        }

        if (exception instanceof HttpException) {
            const status = exception.getStatus();
            const response = exception.getResponse();
            const payload = this.toRpcPayload(status, response);
            return super.catch(new RpcException(payload), host);
        }

        const message =
            exception instanceof Error
                ? exception.message
                : "Internal Server Error";

        const payload: RpcErrorPayload = {
            code: "INTERNAL_SERVER_ERROR",
            message,
        };

        return super.catch(new RpcException(payload), host);
    }

    private toRpcPayload(
        status: number,
        response: string | object,
    ): RpcErrorPayload {
        const code = this.statusToCode(status);

        if (typeof response === "string") {
            return { code, message: response };
        }

        const body = response as Record<string, unknown>;
        const message = this.extractMessage(body) ?? "Request failed";

        const details = this.sanitizeDetails(body);

        return details
            ? { code, message, details }
            : { code, message };
    }

    private statusToCode(status: number): RpcErrorCode {
        switch (status) {
            case HttpStatus.BAD_REQUEST:
                return "VALIDATION_ERROR";
            case HttpStatus.UNAUTHORIZED:
                return "UNAUTHORIZED";
            case HttpStatus.FORBIDDEN:
                return "FORBIDDEN";
            case HttpStatus.NOT_FOUND:
                return "NOT_FOUND";
            case HttpStatus.UNPROCESSABLE_ENTITY:
                return "UNPROCESSABLE_ENTITY";
            case HttpStatus.TOO_MANY_REQUESTS:
                return "TOO_MANY_REQUESTS";
            case HttpStatus.BAD_GATEWAY:
                return "BAD_GATEWAY";
            case HttpStatus.SERVICE_UNAVAILABLE:
                return "SERVICE_UNAVAILABLE";
            case HttpStatus.GATEWAY_TIMEOUT:
                return "GATEWAY_TIMEOUT";
            default:
                return "INTERNAL_SERVER_ERROR";
        }
    }

    private extractMessage(body: Record<string, unknown>): string | undefined {
        const message = body.message;

        if (typeof message === "string") {
            return message;
        }

        if (Array.isArray(message)) {
            return message.map(String).join(", ");
        }

        return undefined;
    }

    private sanitizeDetails(
        body: Record<string, unknown>,
    ): Record<string, unknown> | undefined {
        try {
            const { message: _message, ...rest } = body;
            if (Object.keys(rest).length === 0) {
                return undefined;
            }
            // Ensure details are JSON-serializable before sending over RMQ
            return JSON.parse(JSON.stringify(rest)) as Record<string, unknown>;
        } catch {
            return undefined;
        }
    }
}