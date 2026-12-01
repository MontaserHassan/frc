/* eslint-disable prettier/prettier */
/** user routes — BASE is the controller prefix: /{API}/{API_VERSION}/user{ROUTE} */
const UserRoutes = {
    BASE: 'user',
    REGISTER: '/register',
    LOGIN: '/login',
    PROFILE: '/profile',
    GOOGLE: '/social/google',
    GOOGLE_CALLBACK: '/social/google/callback',
    FACEBOOK: '/social/facebook',
    FACEBOOK_CALLBACK: '/social/facebook/callback',
    LINKEDIN: '/social/linkedin',
    LINKEDIN_CALLBACK: '/social/linkedin/callback',
} as const;



export default UserRoutes;
