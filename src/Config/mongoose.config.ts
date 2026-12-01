/* eslint-disable prettier/prettier */
import mongoose from 'mongoose';

/**
 * Global NoSQL-injection guard: any filter value that is an object with `$` keys
 * (e.g. { email: { $ne: null } }) is wrapped in $eq, so it is matched literally instead of executed.
 * Use mongoose.trusted({...}) for an intentional operator. Top-level `$` keys from requests
 * (e.g. $where) are already removed by SanitizeInputInterceptor before they can reach a query.
 * Must be imported before any model is compiled.
 */
mongoose.set('sanitizeFilter', true);



export default mongoose;
