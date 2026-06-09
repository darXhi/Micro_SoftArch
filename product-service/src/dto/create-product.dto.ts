import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  Min,
  MinLength,
  Validate,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';

@ValidatorConstraint({ name: 'minThreeWords', async: false })
class MinThreeWordsConstraint implements ValidatorConstraintInterface {
  validate(value: string) {
    if (!value) return false;
    const words = value.trim().split(/\s+/).filter((w) => w.length > 0);
    return words.length >= 3;
  }

  defaultMessage(args: ValidationArguments) {
    return 'Product name must contain at least 3 words';
  }
}

export class CreateProductDto {
  @ApiProperty({ example: 'Espresso Latte Grande' })
  @IsNotEmpty()
  @IsString()
  @Validate(MinThreeWordsConstraint)
  name: string;

  @ApiProperty({ example: 'A rich and creamy espresso blend with steamed milk' })
  @IsNotEmpty()
  @IsString()
  @MinLength(20)
  description: string;

  @ApiProperty({ example: 35000 })
  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  @Min(1)
  price: number;

  @ApiProperty({ example: 100 })
  @IsNotEmpty()
  @IsInt()
  @Min(0)
  @Max(999)
  stock: number;

  @ApiProperty({ example: 'https://example.com/image.jpg', required: false })
  @IsOptional()
  @IsString()
  image_url?: string;

  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  @IsInt()
  category_id: number;
}
