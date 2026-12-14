import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Book } from '../books/book.entity';
import { BooksModule } from '../books/books.module';
import { Loan } from './loan.entity';
import { LoansController } from './loans.controller';
import { LoansService } from './loans.service';

@Module({
  imports: [TypeOrmModule.forFeature([Loan, Book]), AuthModule, BooksModule],
  controllers: [LoansController],
  providers: [LoansService],
})
export class LoansModule {}
