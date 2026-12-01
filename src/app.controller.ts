/* eslint-disable prettier/prettier */
import { Controller, Get, Request, Response } from '@nestjs/common';

import { ResponseInterface } from './Core/Interfaces/response.interface';
import { AppRoutes } from 'src/Core/Routes/index.route';



@Controller(AppRoutes.BASE)
export default class AppController {

  constructor() { };

  @Get(AppRoutes.HEALTH)
  getHello(@Request() req, @Response() res): Record<string, any> {
    const responseData = 'Hello from: Restaurant Management System!';
    const response: ResponseInterface = {
      responseCode: 200,
      responseMessage: responseData,
      data: {},
    };

    return res.status(response.responseCode).send(response);
  };

};