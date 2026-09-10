/* eslint-disable prettier/prettier */
export interface ResponseInterface {
    responseCode: number,
    responseMessage: string,
    responseMessageParams?: Record<string, string | number>,
    data: Record<string, any>;
};