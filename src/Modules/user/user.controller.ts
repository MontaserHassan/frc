/* eslint-disable prettier/prettier */
import { Controller, Get, Post, Body, UseGuards, Request, Response, HttpStatus, } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';

import UserService from './user.service';
import JwtAuthGuard from 'src/Guards/auth/auth.guard';
import GoogleAuthGuard from 'src/Guards/social/google.guard';
import FacebookAuthGuard from 'src/Guards/social/facebook.guard';
import LinkedinAuthGuard from 'src/Guards/social/linkedin.guard';
import { ErrorUserMessage, SuccessUserMessage } from './Messages/index.message';
import CreateUserDto from './dto/create-user.dto';
import SignInUserDto from './dto/sign-in-user.dto';
import SocialUserDto from './dto/social-user.dto';
import { ApiAcceptedResponse, ApiBadRequestResponse, ApiBody, ApiOkResponse, ApiOperation, ApiResponse, ApiResponseProperty, ApiUnauthorizedResponse } from '@nestjs/swagger';
import Constants from 'src/Core/Constant/constant.constant';



@Controller('user')
export default class UserController {

  constructor(private readonly userService: UserService,) { };

  ///////////////////////////// form /////////////////////////////

  @Post('/register')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOperation({ summary: 'User register' })
  @ApiOkResponse({ description: SuccessUserMessage.CREATED })
  @ApiBadRequestResponse({ description: ErrorUserMessage.USER_ALREADY_LOGGED_IN })
  @ApiBody({ type: CreateUserDto })
  @ApiResponseProperty({ type: { responseCode: HttpStatus.OK, responseMessage: SuccessUserMessage.CREATED, data: { user: Object } } })
  async register(createUserDto: CreateUserDto) {
    const newUser = await this.userService.register(createUserDto);
    return {
      responseCode: HttpStatus.OK,
      responseMessage: SuccessUserMessage.CREATED,
      data: {
        user: newUser,
      },
    };
  };

  @Post('/login')
  @Throttle({ default: { limit: 5, ttl: 60_000 } }) // brute-force protection
  @ApiOperation({ summary: 'User login' })
  @ApiOkResponse({ description: SuccessUserMessage.LOGIN })
  @ApiUnauthorizedResponse({ description: ErrorUserMessage.EMAIL_OR_PASSWORD_INCORRECT })
  @ApiBody({ type: SignInUserDto })
  @ApiResponseProperty({ type: { responseCode: HttpStatus.OK, responseMessage: SuccessUserMessage.LOGIN, data: { newToken: String, user: Object } } })
  async login(@Body() signInUserDto: SignInUserDto,) {
    const user = await this.userService.login(signInUserDto);
    return {
      responseCode: HttpStatus.OK,
      responseMessage: SuccessUserMessage.LOGIN,
      data: user,
    };
  };

  ///////////////////////////// google /////////////////////////////

  @Get('/social/google')
  @ApiOperation({ summary: 'Redirect to Google login' })
  @UseGuards(GoogleAuthGuard)
  googleAuth() { };

  @Get('/social/google/callback')
  @ApiOperation({ summary: 'Google OAuth callback' })
  @UseGuards(GoogleAuthGuard)
  async addAndLoginGoogle(@Request() req, @Response({ passthrough: true }) res, @Body() socialUserDto: SocialUserDto,) {
    socialUserDto.provider = 'google';
    await this.userService.addAndLoginSocialUser(socialUserDto);
    return res.redirect(`${Constants.SUCCEEDED_URL}/`);
  };

  ///////////////////////////// facebook /////////////////////////////

  @Get('/social/facebook')
  @ApiOperation({ summary: 'Redirect to Facebook login' })
  @UseGuards(FacebookAuthGuard)
  facebookAuth() { };

  @Get('/social/facebook/callback')
  @UseGuards(FacebookAuthGuard)
  async addAndLoginFacebook(@Body() socialUserDto: SocialUserDto,) {
    socialUserDto.provider = 'facebook';
    const user = await this.userService.addAndLoginSocialUser(socialUserDto);
    return {
      responseCode: HttpStatus.OK,
      responseMessage: '',
      data: user,
    };
  };

  ///////////////////////////// linkedin /////////////////////////////

  @Get('/social/linkedin')
  @ApiOperation({ summary: 'Redirect to Linkedin login' })
  @UseGuards(LinkedinAuthGuard)
  linkedinAuth() { };

  @Get('/social/linkedin/callback')
  @UseGuards(LinkedinAuthGuard)
  async addAndLoginLinkedin(@Body() socialUserDto: SocialUserDto,) {
    socialUserDto.provider = 'linkedin';
    const user = await this.userService.addAndLoginSocialUser(socialUserDto);
    return {
      responseCode: HttpStatus.OK,
      responseMessage: '',
      data: user,
    };
  };

  @Get('/profile')
  @UseGuards(JwtAuthGuard)
  async getProfiler(@Request() req,) {
    const user = await this.userService.getProfiler(req.user.userId);
    return {
      responseCode: HttpStatus.OK,
      responseMessage: SuccessUserMessage.PROFILE,
      data: {
        user: user,
      },
    };
  };

};
