import { Controller, Get, Param, Query, UseGuards, Request } from '@nestjs/common';
import { StoresService } from './stores.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/roles.guard';
import { UserRole } from '../users/user.entity';

@Controller('stores')
@UseGuards(JwtAuthGuard)
export class StoresController {
  constructor(private storesService: StoresService) {}

  @Get()
  findAll(
    @Request() req,
    @Query('name') name?: string,
    @Query('address') address?: string,
    @Query('sortField') sortField?: string,
    @Query('sortOrder') sortOrder?: 'ASC' | 'DESC',
  ) {
    const userId = req.user?.role === UserRole.USER ? req.user.id : undefined;
    return this.storesService.findAll(
      { name, address },
      sortField ? { field: sortField, order: sortOrder || 'ASC' } : undefined,
      userId,
    );
  }

  @Get('my-store')
  @Roles(UserRole.STORE_OWNER)
  @UseGuards(RolesGuard)
  getMyStore(@Request() req) {
    return this.storesService.findByOwner(req.user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.storesService.findOne(id);
  }
}
