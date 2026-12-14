import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Loan } from '../loans/loan.entity';

@Entity('books')
export class Book {
  @PrimaryGeneratedColumn()
  id;

  @Column({ type: 'varchar', length: 255 })
  judul;

  @Column({ type: 'varchar', length: 255 })
  penulis;

  @Column({ type: 'varchar', length: 255 })
  penerbit;

  @Column({ type: 'int' })
  tahun_terbit;

  @Column({ type: 'int', default: 0 })
  stok;

  @Column({ type: 'varchar', length: 255, nullable: true })
  cover;

  @Column({ type: 'varchar', length: 255, nullable: true })
  cover_name;

  @CreateDateColumn()
  created_at;

  @UpdateDateColumn()
  updated_at;

  @OneToMany(() => Loan, (loan) => loan.book)
  loans;
}
