import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsPositive } from 'class-validator';

export class AddCartDto {
  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  product_id: number;

  @ApiProperty({ example: 2 })
  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  quantity: number;
}
