/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

import MockDataService from './mock-data.service';
import MockDataController from './mock-data.controller';
import MockDataRepository from './repository/mock-data.repository';
import { MockData, MockDataSchema } from './entities/mock-data.entity';



@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true, }),
        MongooseModule.forFeature([{ name: MockData.name, schema: MockDataSchema }]),
    ],
    controllers: [MockDataController,],
    providers: [MockDataService, MockDataRepository,],
})
export default class MockDataModule { };
