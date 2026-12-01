/* eslint-disable prettier/prettier */
import AppRoutes from './app.route';
import UserRoutes from './user.route';
import NewsRoutes from './news.route';
import ContactUsRoutes from './contact-us.route';
import MockDataRoutes from './mock-data.route';
import PaymentRoutes from './payment.route';



/** every route in the app, grouped by module (each module lives in its own *.route.ts file) */
const Routes = {
    APP: AppRoutes,
    USER: UserRoutes,
    NEWS: NewsRoutes,
    CONTACT_US: ContactUsRoutes,
    MOCK_DATA: MockDataRoutes,
    PAYMENT: PaymentRoutes,
} as const;



export {
    AppRoutes,
    UserRoutes,
    NewsRoutes,
    ContactUsRoutes,
    MockDataRoutes,
    PaymentRoutes,
};
export default Routes;
