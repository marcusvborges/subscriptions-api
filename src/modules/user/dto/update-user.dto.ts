import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class UpdateUserDto {
  @ApiProperty({
    example: 'user.updated@example.com',
  })
  @IsString()
  @IsEmail()
  @IsNotEmpty()
  email?: string;

  @ApiProperty({
    example: 'User Updated',
  })
  @IsNotEmpty()
  fullName?: string;
}
