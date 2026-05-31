import { Module } from '@nestjs/common';
import { Db, getDb } from './client';

export const DB = Symbol('DB');

@Module({
  providers: [
    {
      provide: DB,
      useFactory: (): Db => getDb(),
    },
  ],
  exports: [DB],
})
export class DbModule {}
