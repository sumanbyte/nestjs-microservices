import { ArgumentsHost, Catch, HttpException, HttpStatus } from "@nestjs/common";
import { BaseRpcExceptionFilter, RpcException } from "@nestjs/microservices";
import { Observable, throwError } from "rxjs";
import { RpcErrorPayload } from "./rpc-types";


@Catch()
export class RpcExceptionFilter extends BaseRpcExceptionFilter {

    catch(exception: RpcException | HttpException, host: ArgumentsHost): Observable<any> {

        if (exception instanceof RpcException) {
            return super.catch(exception, host)
        }

        const status = exception?.getStatus?.();
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();

        if (status == 400) {
            const payload: RpcErrorPayload = {
                code: "VALIDATION_ERROR",
                message: "Validation Failed",
                details: response
            }

            return super.catch(new RpcException(payload), host);
        }

        const payload: RpcErrorPayload = {
            code: "INTERNAL_SERVER_ERROR",
            message: "Internal Server Error",
            details: response
        }

        return super.catch(new RpcException(payload), host);
    }


}