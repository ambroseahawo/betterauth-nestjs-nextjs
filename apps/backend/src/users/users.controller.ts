import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  AllowAnonymous,
  AuthGuard,
  Session,
  UserSession,
} from '@thallesp/nestjs-better-auth';

@Controller('users')
@UseGuards(AuthGuard)
export class UsersController {
  @Get('session')
  async getSession(@Session() session: UserSession): Promise<UserSession> {
    return await Promise.resolve(session);
  }

  @Get('public')
  @AllowAnonymous()
  getPublic() {
    return true;
  }
}
