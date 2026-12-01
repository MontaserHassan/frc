/* eslint-disable prettier/prettier */
import { Controller, Post, Body, HttpStatus, } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { I18n, I18nContext } from 'nestjs-i18n';

import Util from 'src/Modules/Utils/util.util';
import ContactUsService from './contact-us.service';
import CreateContactUsDto from './dto/create-contact-us.dto';
import { SuccessContactUsMessage } from './Messages/index.message';
import { ContactUsRoutes } from 'src/Core/Routes/index.route';


@Controller(ContactUsRoutes.BASE)
export default class ContactUsController {
  constructor(
    private readonly util: Util,
    private readonly contactUSService: ContactUsService,
  ) { };

  @Post(ContactUsRoutes.CREATE)
  @Throttle({ default: { limit: 3, ttl: 60_000 } }) // each message sends an email
  async create(@Body() createContactUsDto: CreateContactUsDto, @I18n() i18n: I18nContext) {
    const messageId = this.util.generateId();
    createContactUsDto.messageId = messageId;
    const emailMessage = {
      email: createContactUsDto.email,
      userName: createContactUsDto.userName,
      phoneNumber: createContactUsDto.phoneNumber,
      messageId: messageId,
      content: createContactUsDto.content,
      subject: i18n.t(SuccessContactUsMessage.CREATED, { args: { messageId } }),
      template: 'contact-us-confirmation.html',
    };
    await this.contactUSService.create(createContactUsDto, emailMessage);
    return {
      responseCode: HttpStatus.CREATED,
      responseMessage: SuccessContactUsMessage.CREATED,
      responseMessageParams: { messageId },
      data: {
        message: createContactUsDto,
      },
    };
  };

};
