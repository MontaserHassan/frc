/* eslint-disable prettier/prettier */
export default class FilterUserDataDto {
    readonly email?: string;
    readonly provider?: 'form' | 'google' | 'facebook' | 'linkedin';
    readonly providerId?: string;
    readonly countryCode?: string;
    readonly phoneNumber?: string;
};