import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsUUID } from 'class-validator';

export class CreateSubscriptionDto {
  @ApiProperty({
    example: 'user-id',
  })
  @IsUUID()
  @IsNotEmpty()
  userId!: string;

  @ApiProperty({
    example: 'plan-id',
  })
  @IsUUID()
  @IsNotEmpty()
  planId!: string;

  @ApiProperty({
    example: 'monthly-price-id',
  })
  @IsUUID()
  @IsNotEmpty()
  planPriceId!: string;
}
