/* eslint-disable prettier/prettier */
import { SetMetadata } from '@nestjs/common';

export const SKIP_SANITIZE_KEY = 'skipSanitize';

/** opt a route out of input sanitising (e.g. signed webhooks, where the body must stay byte-identical) */
const SkipSanitize = () => SetMetadata(SKIP_SANITIZE_KEY, true);



export default SkipSanitize;
