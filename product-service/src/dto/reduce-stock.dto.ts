import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsPositive } from 'class-validator';

export class ReduceStockDto {
  @ApiProperty({ example: 5 })
  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  quantity: number;
}
