/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';

import MockDataRepository from './repository/mock-data.repository';
import CreateMockDataDto from './dto/create-mock-data.dto';



@Injectable()
export default class MockDataService {

  constructor(private readonly mockDataRepository: MockDataRepository) { };

  async create(createMockDataDto: CreateMockDataDto) {
    const createdMockData = await this.mockDataRepository.create(createMockDataDto);
    return createdMockData;
  };

  async findAll() {
    const allMockData = await this.mockDataRepository.findAll();
    return allMockData;
  };

};
