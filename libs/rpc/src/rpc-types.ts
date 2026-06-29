


export type RpcErrorCode =
    | "BAD_REQUEST"
    | "VALIDATION_ERROR"
    | "UNAUTHORIZED"
    | "FORBIDDEN"
    | "NOT_FOUND"
    | "INTERNAL_SERVER_ERROR"
    | "SERVICE_UNAVAILABLE"
    | "TIMEOUT"
    | "UNPROCESSABLE_ENTITY"
    | "TOO_MANY_REQUESTS"
    | "BAD_GATEWAY"
    | "SERVICE_UNAVAILABLE"
    | "GATEWAY_TIMEOUT"
    | "HTTP_VERSION_NOT_SUPPORTED"


export type RpcErrorPayload = {
    code: RpcErrorCode;
    message: string;
    details?: Record<string, any>;
}