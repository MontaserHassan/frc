/* eslint-disable prettier/prettier */
import { Controller, Post, Get, Body, HttpStatus, } from '@nestjs/common';

import MockDataService from './mock-data.service';
import CreateMockDataDto from './dto/create-mock-data.dto';
import { SuccessMockDataMessage } from './Messages/index.message';



@Controller('mock-data')
export default class MockDataController {
  constructor(
    private readonly mockDataService: MockDataService,
  ) { };

  @Post('/')
  async create(@Body() createMockDataDto: CreateMockDataDto) {
    console.log('createMockDataDto: ', createMockDataDto);
    const createdMockData = await this.mockDataService.create(createMockDataDto);
    return {
      responseCode: HttpStatus.CREATED,
      responseMessage: SuccessMockDataMessage.CREATED,
      data: {
        mockData: createdMockData,
      },
    };
  };

  @Get('/')
  async findAll() {
    const allMockData = await this.mockDataService.findAll();
    return {
      responseCode: HttpStatus.OK,
      responseMessage: SuccessMockDataMessage.FOUND,
      data: {
        mockData: allMockData,
      },
    };
  };

};
