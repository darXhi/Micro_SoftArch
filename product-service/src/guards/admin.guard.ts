import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Access denied.');
    }

    const path = request.route?.path || request.path || '';
    if (path.endsWith('/reduce')) {
      if (user.role === 'ADMIN' || user.role === 'CUSTOMER') {
        return true;
      }
    }

    if (user.role !== 'ADMIN') {
      throw new ForbiddenException('Access denied. Admin only.');
    }

    return true;
  }
}

