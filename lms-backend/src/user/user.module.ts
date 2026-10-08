import { Module } from '@nestjs/common';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { ParentController } from './parent.controller';
import { ParentService } from './parent.service';

@Module({
  controllers: [UserController, ParentController],
  providers: [UserService, ParentService],
  exports: [UserService, ParentService],
})
export class UserModule {}
