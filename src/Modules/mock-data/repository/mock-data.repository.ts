/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { MockData, MockDataDocument } from '../entities/mock-data.entity';
import CreateMockDataDto from '../dto/create-mock-data.dto';



@Injectable()
export default class MockDataRepository {

  constructor(@InjectModel(MockData.name) private mockDataModel: Model<MockDataDocument>) { };

  async create(createMockDataDto: CreateMockDataDto) {
    const createdMockData = await this.mockDataModel.create(createMockDataDto);
    return createdMockData;
  };

  async findAll(): Promise<MockData[]> {
    const allMockData = await this.mockDataModel.find().select('-__v').sort({ createdAt: -1 });
    return allMockData;
  };

};
