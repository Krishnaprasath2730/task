import {
  IsEmail,
  IsString,
  IsEnum,
  IsOptional,
  MinLength,
  MaxLength,
  Matches,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Role } from '../../common/enums/role.enum';
import { Status } from '../../common/enums/status.enum';

export class UpdateMemberDto {
  @ApiPropertyOptional({ example: 'Jane Doe Updated' })
  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'Name must be at least 2 characters' })
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional({ example: 'jane.new@example.com' })
  @IsOptional()
  @IsEmail({}, { message: 'Please provide a valid email' })
  email?: string;

  @ApiPropertyOptional({ example: 'NewStrongP@ss1' })
  @IsOptional()
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message:
      'Password must contain uppercase, lowercase, number, and special character',
  })
  password?: string;

  @ApiPropertyOptional({ enum: Role, example: Role.MEMBER })
  @IsOptional()
  @IsEnum(Role, { message: 'Role must be ADMIN, MANAGER, or MEMBER' })
  role?: Role;

  @ApiPropertyOptional({ enum: Status, example: Status.ACTIVE })
  @IsOptional()
  @IsEnum(Status, { message: 'Status must be ACTIVE or INACTIVE' })
  status?: Status;
}
