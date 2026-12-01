/* eslint-disable prettier/prettier */
/** mock data routes — BASE is the controller prefix: /{API}/{API_VERSION}/mock-data{ROUTE} */
const MockDataRoutes = {
    BASE: 'mock-data',
    CREATE: '/',
    GET_ALL: '/',
} as const;



export default MockDataRoutes;
