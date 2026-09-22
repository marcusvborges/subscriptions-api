import { createParamDecorator, ExecutionContext } from '@nestjs/common';

import type { AuthUser } from '../interfaces/auth-user.interface';
import type { AuthenticatedRequest } from '../interfaces/authenticated-request';

export const CurrentUser = createParamDecorator(
  (
    data: keyof AuthUser | undefined,
    context: ExecutionContext,
  ): AuthUser | AuthUser[keyof AuthUser] => {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    const user = request.user;

    if (data === undefined) {
      return user;
    }

    return user[data];
  },
);
