import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { CategoriesService } from './categories.service';

@ApiTags('Categories')
@Controller('categories')
export class CategoriesController {
  constructor(private categoriesService: CategoriesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all categories' })
  findAll() {
    return this.categoriesService.findAll();
  }

  @Get(':categoryId/products')
  @ApiOperation({ summary: 'Get products by category' })
  findProductsByCategory(@Param('categoryId', ParseIntPipe) categoryId: number) {
    return this.categoriesService.findProductsByCategory(categoryId);
  }
}
