import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MinLength,
  Validate,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';

@ValidatorConstraint({ name: 'lettersOnly', async: false })
class LettersOnlyConstraint implements ValidatorConstraintInterface {
  validate(value: string) {
    if (!value) return false;
    for (let i = 0; i < value.length; i++) {
      const c = value[i];
      if (!((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || c === ' ')) {
        return false;
      }
    }
    return true;
  }

  defaultMessage(args: ValidationArguments) {
    return `${args.property} must contain letters only`;
  }
}

@ValidatorConstraint({ name: 'validEmailDomain', async: false })
class ValidEmailDomainConstraint implements ValidatorConstraintInterface {
  validate(value: string) {
    if (!value) return false;
    const validDomains = ['.com', '.net', '.org', '.id'];
    return validDomains.some((d) => value.endsWith(d));
  }

  defaultMessage() {
    return 'Email must end with .com, .net, .org, or .id';
  }
}

@ValidatorConstraint({ name: 'passwordRules', async: false })
class PasswordRulesConstraint implements ValidatorConstraintInterface {
  validate(value: string) {
    if (!value) return false;
    if (value.includes(' ')) return false;
    if (value.length < 8) return false;
    let digitCount = 0;
    for (let i = 0; i < value.length; i++) {
      if (value[i] >= '0' && value[i] <= '9') digitCount++;
    }
    if (digitCount < 2) return false;
    return true;
  }

  defaultMessage() {
    return 'Password must be at least 8 characters, contain at least 2 digits, and have no spaces';
  }
}

export class RegisterDto {
  @ApiProperty({ example: 'John' })
  @IsNotEmpty()
  @IsString()
  @Validate(LettersOnlyConstraint)
  first_name: string;

  @ApiProperty({ example: 'Doe' })
  @IsNotEmpty()
  @IsString()
  @Validate(LettersOnlyConstraint)
  last_name: string;

  @ApiProperty({ example: 'john@example.com' })
  @IsNotEmpty()
  @IsEmail()
  @Validate(ValidEmailDomainConstraint)
  email: string;

  @ApiProperty({ example: 'password12' })
  @IsNotEmpty()
  @IsString()
  @Validate(PasswordRulesConstraint)
  password: string;
}
