import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1787144145382 implements MigrationInterface {
  name = 'Migration1787144145382';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "subscriptions" DROP COLUMN "active"`);
    await queryRunner.query(
      `CREATE TYPE "public"."subscriptions_status_enum" AS ENUM('PENDING_PAYMENT', 'ACTIVE', 'CANCELLED', 'EXPIRED')`,
    );
    await queryRunner.query(
      `ALTER TABLE "subscriptions" ADD "status" "public"."subscriptions_status_enum" NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "subscriptions" ADD "paymentDueAt" TIMESTAMP WITH TIME ZONE`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "subscriptions" DROP COLUMN "paymentDueAt"`,
    );
    await queryRunner.query(`ALTER TABLE "subscriptions" DROP COLUMN "status"`);
    await queryRunner.query(`DROP TYPE "public"."subscriptions_status_enum"`);
    await queryRunner.query(
      `ALTER TABLE "subscriptions" ADD "active" boolean NOT NULL DEFAULT true`,
    );
  }
}
