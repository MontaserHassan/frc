/* eslint-disable prettier/prettier */
/** news routes — BASE is the controller prefix: /{API}/{API_VERSION}/news{ROUTE} */
const NewsRoutes = {
    BASE: 'news',
    CREATE: '/',
    GET_ALL: '/',
    SLIDER: '/slider',
    GET_ONE: '/:newsId',
    UPDATE: '/',
    DELETE: '/:newsId',
} as const;



export default NewsRoutes;
