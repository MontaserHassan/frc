/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable prettier/prettier */
import { Controller, Get, Post, Body, Patch, Param, Query, Delete, UseGuards, HttpStatus, } from '@nestjs/common';

import NewsService from './news.service';
import Util from 'src/Modules/Utils/util.util';
import CustomExceptionFilter from 'src/Core/Error/error-exception.error';
import CreateNewsDto from './dto/create-news.dto';
import UpdateNewsDto from './dto/update-news.dto';
import { ErrorNewsMessage, SuccessNewsMessage } from './Messages/index.message';



@Controller('news')
export default class NewsController {

  constructor(private readonly newsService: NewsService, private readonly util: Util) { };

  @Post('/')
  @UseGuards()
  async create(@Body() createNewsDto: CreateNewsDto,) {
    const newNews = await this.newsService.create(createNewsDto);
    if (!newNews) throw new CustomExceptionFilter(ErrorNewsMessage.NOT_CREATED, 400, ['news']);
    return {
      responseCode: HttpStatus.CREATED,
      responseMessage: SuccessNewsMessage.CREATED,
      data: {
        news: newNews,
      },
    };
  };

  @Get('/')
  async findAll(@Query('lang') lang: string, @Query('page') page: number, @Query('limit') limit: number) {
    const totalDocuments = await this.newsService.totalDocuments();
    const pagination = this.util.pagination(totalDocuments, Number(page), Number(limit));
    const allNews = await this.newsService.findWithPagination(pagination.limit, pagination.skip);
    return {
      responseCode: HttpStatus.OK,
      responseMessage: SuccessNewsMessage.GET_ALL_NEWS,
      data: {
        allNews: allNews,
        currentPage: pagination.currentPage,
        skip: pagination.skip,
        limit: pagination.limit,
        totalPages: pagination.totalPages,
        totalDocuments: pagination.totalDocuments,
      },
    };
  };

  @Get('/slider')
  async findSlider(@Query('lang') lang: string,) {
    const sliderNews = await this.newsService.findByProps({ special: true });
    return {
      responseMessage: sliderNews.length ? SuccessNewsMessage.GET_FOR_SLIDER : SuccessNewsMessage.NO_SLIDER_NEWS,
      responseCode: HttpStatus.OK,
      data: {
        news: sliderNews,
        sliderLength: sliderNews.length,
      },
    };
  };

  @Get('/:newsId')
  async findOne(@Param('newsId') newsId: string,) {
    const news = await this.newsService.findById(newsId);
    if (!news) throw new CustomExceptionFilter(ErrorNewsMessage.NOT_FOUND, 404, ['news']);
    return {
      responseMessage: SuccessNewsMessage.GET_ONE_NEWS,
      responseCode: HttpStatus.OK,
      data: {
        news: news,
      },
    };
  };

  @Patch('/')
  @UseGuards()
  async update(@Body() updateNewsDto: UpdateNewsDto,) {
    const isMediaExisting = await this.newsService.findById(updateNewsDto.newsId);
    if (!isMediaExisting) throw new CustomExceptionFilter(ErrorNewsMessage.NOT_FOUND, 404, ['news']);
    updateNewsDto.media = updateNewsDto.media && updateNewsDto.media != 'null' ? updateNewsDto.media : isMediaExisting.media;
    updateNewsDto.special = updateNewsDto.special ? updateNewsDto.special : isMediaExisting.special;
    const updatedNews = await this.newsService.update(updateNewsDto);
    return {
      responseMessage: SuccessNewsMessage.UPDATED,
      responseCode: HttpStatus.OK,
      data: {
        news: updatedNews,
      },
    };
  };

  @Delete('/:newsId')
  async remove(@Param('newsId') newsId: string,) {
    await this.newsService.remove(newsId);
    return {
      responseMessage: SuccessNewsMessage.DELETED,
      responseCode: HttpStatus.OK,
      data: {},
    };
  };

};
