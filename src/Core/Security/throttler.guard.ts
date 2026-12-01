/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';



@Injectable()
export default class AppThrottlerGuard extends ThrottlerGuard {

    /**
     * Default tracker uses req.ips[0] (left-most X-Forwarded-For), which the client can forge.
     * req.ip honours `trust proxy`, so it is the address nginx actually saw.
     */
    protected async getTracker(req: Record<string, any>): Promise<string> {
        return req.ip;
    };

};
