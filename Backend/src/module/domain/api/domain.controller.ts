import {
  Body,
  Controller,
  Delete,
  Get,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  JwtAuthGuard,
  type AuthenticatedRequest,
} from '../../auth/api/guards/jwt-auth.guard.js';
import { DOMAIN_MESSAGES } from './constants/domain.constants.js';
import { DomainService } from './domain.service.js';
import {
  ApiConnectDomain,
  ApiDisconnectDomain,
  ApiGetDomain,
} from './domain.swagger.js';
import { SetDomainDto } from './dto/set-domain.dto.js';

@Controller('domain')
export class DomainController {
  constructor(private readonly domainService: DomainService) {}

  @ApiGetDomain()
  @UseGuards(JwtAuthGuard)
  @Get()
  async get(@Req() request: AuthenticatedRequest) {
    return {
      success: true,
      domain: await this.domainService.get(request.user.sub),
    };
  }

  @ApiConnectDomain()
  @UseGuards(JwtAuthGuard)
  @Put()
  async connect(
    @Req() request: AuthenticatedRequest,
    @Body() dto: SetDomainDto,
  ) {
    return {
      success: true,
      message: DOMAIN_MESSAGES.CONNECTED,
      domain: await this.domainService.connect(request.user.sub, dto),
    };
  }

  @ApiDisconnectDomain()
  @UseGuards(JwtAuthGuard)
  @Delete()
  async disconnect(@Req() request: AuthenticatedRequest) {
    await this.domainService.disconnect(request.user.sub);
    return {
      success: true,
      message: DOMAIN_MESSAGES.DISCONNECTED,
    };
  }
}
