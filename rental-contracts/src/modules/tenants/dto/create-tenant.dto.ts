import {
  IsString,
  IsEmail,
  IsEnum,
  IsDateString,
  IsOptional,
  IsNotEmpty,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CivilStatus } from '../../../common/enums/civil-status.enum';

export class CreateTenantDto {
  @ApiProperty({ example: 'Juan' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Pérez García' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ example: '12345678' })
  @IsString()
  @IsNotEmpty()
  dni: string;

  @ApiProperty({ example: '1985-03-15' })
  @IsDateString()
  birthDate: string;

  @ApiProperty({ enum: CivilStatus, example: CivilStatus.SOLTERO })
  @IsEnum(CivilStatus)
  civilStatus: CivilStatus;

  @ApiPropertyOptional({ example: 'Comerciante' })
  @IsOptional()
  @IsString()
  occupation?: string;

  @ApiProperty({ example: 'juan.perez@email.com' })
  @IsEmail({}, { message: 'Email inválido' })
  email: string;

  @ApiProperty({ example: '987654321' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiPropertyOptional({ example: '987654321' })
  @IsOptional()
  @IsString()
  whatsapp?: string;

  @ApiProperty({ example: 'Av. Los Álamos 123' })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiProperty({ example: 'Miraflores' })
  @IsString()
  @IsNotEmpty()
  district: string;

  @ApiProperty({ example: 'Lima' })
  @IsString()
  @IsNotEmpty()
  province: string;

  @ApiProperty({ example: 'Lima' })
  @IsString()
  @IsNotEmpty()
  department: string;

  @ApiPropertyOptional({ example: 'Frente al parque' })
  @IsOptional()
  @IsString()
  reference?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}
