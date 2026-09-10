/* eslint-disable prettier/prettier */
import { Controller, Post, Get, Body, Req, Res, HttpStatus, } from '@nestjs/common';
import { Request, Response } from 'express';

import MockDataService from './mock-data.service';
import CreateMockDataDto from './dto/create-mock-data.dto';
import SuccessResponse from 'src/Core/helpers/success-response.helper';
import { SuccessMockDataMessage } from './Messages/index.message';



@Controller('mock-data')
export default class MockDataController {
  constructor(
    private readonly mockDataService: MockDataService,
  ) { };

  @Post('/')
  async create(@Req() req: Request, @Res() res: Response, @Body() createMockDataDto: CreateMockDataDto) {
    try {
      console.log('createMockDataDto: ', createMockDataDto);
      const createdMockData = await this.mockDataService.create(createMockDataDto);
      return SuccessResponse.send(req, res, {
        responseCode: HttpStatus.CREATED,
        responseMessage: SuccessMockDataMessage.CREATED,
        data: {
          mockData: createdMockData,
        },
      });
    } catch (err) {
      throw err;
    };
  };

  @Get('/')
  async findAll(@Req() req: Request, @Res() res: Response) {
    try {
      const allMockData = await this.mockDataService.findAll();
      return SuccessResponse.send(req, res, {
        responseCode: HttpStatus.OK,
        responseMessage: SuccessMockDataMessage.FOUND,
        data: {
          mockData: allMockData,
        },
      });
    } catch (err) {
      throw err;
    };
  };

};
