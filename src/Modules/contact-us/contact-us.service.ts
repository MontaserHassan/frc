/* eslint-disable prettier/prettier */
import { Inject, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ClientProxy } from '@nestjs/microservices';
import { Model } from 'mongoose';

import { ContactUS, ContactUSDocument } from './entities/contact-us.database';
import CreateContactUsDto from './dto/create-contact-us.dto';
import { RABBIT_MQ_SERVICE } from 'src/Core/Constant/rabbit-mq.constant';



@Injectable()
export default class ContactUsService {

  constructor(
    @InjectModel(ContactUS.name) private contactUsModel: Model<ContactUSDocument>,
    @Inject(RABBIT_MQ_SERVICE) private readonly rabbitMqClient: ClientProxy,
  ) { }

  async create(createContactUsDto: CreateContactUsDto, emailMessage: Record<string, any>) {
    this.rabbitMqClient.emit('save_message_contact_us', createContactUsDto);
    this.rabbitMqClient.emit('send_email', emailMessage);
  };

  async findAll(): Promise<ContactUS[]> {
    const allContactUS = await this.contactUsModel.find().select('-__v').sort({ createdAt: -1 });
    return allContactUS;
  };

};