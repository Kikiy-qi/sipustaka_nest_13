import {
  Dependencies,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Book } from '../books/book.entity';
import { BooksService } from '../books/books.service';
import { Loan } from './loan.entity';

@Injectable()
@Dependencies(getRepositoryToken(Loan), getRepositoryToken(Book), BooksService)
export class LoansService {
  constructor(loansRepository, booksRepository, booksService) {
    this.loansRepository = loansRepository;
    this.booksRepository = booksRepository;
    this.booksService = booksService;
  }

  toResponse(loan) {
    return {
      id: loan.id,
      book_id: loan.book_id,
      user_id: loan.user_id,
      tanggal_pinjam: loan.tanggal_pinjam,
      tanggal_kembali: loan.tanggal_kembali,
      status: loan.status,
      created_at: loan.created_at,
      updated_at: loan.updated_at,
      book: loan.book ? this.booksService.toResponse(loan.book) : null,
      user: loan.user
        ? { id: loan.user.id, name: loan.user.name, email: loan.user.email }
        : null,
    };
  }

  async ensureBookExists(bookId) {
    const book = await this.booksRepository.findOne({
      where: { id: Number(bookId) },
    });
    if (!book) {
      throw new UnprocessableEntityException({
        message: 'Data yang dikirim tidak valid',
        errors: { book_id: ['Buku tidak ditemukan.'] },
      });
    }
  }

  ensureDateOrder(tanggalPinjam, tanggalKembali) {
    const pinjamDate = String(tanggalPinjam).slice(0, 10);
    const kembaliDate = String(tanggalKembali).slice(0, 10);
    if (kembaliDate < pinjamDate) {
      throw new UnprocessableEntityException({
        message: 'Data yang dikirim tidak valid',
        errors: {
          tanggal_kembali: [
            'Tanggal kembali harus sama atau setelah tanggal pinjam.',
          ],
        },
      });
    }
  }

  async findEntity(id) {
    const loan = await this.loansRepository.findOne({
      where: { id: Number(id) },
      relations: { book: true, user: true },
    });
    if (!loan) {
      throw new NotFoundException('Peminjaman tidak ditemukan');
    }
    return loan;
  }

  async findOwnedLoan(id, userId) {
    const loan = await this.findEntity(id);
    if (Number(loan.user_id) !== Number(userId)) {
      throw new ForbiddenException(
        'Anda tidak memiliki izin untuk mengubah peminjaman ini',
      );
    }
    return loan;
  }

  async findAll() {
    const loans = await this.loansRepository.find({
      relations: { book: true, user: true },
      order: { created_at: 'DESC', id: 'DESC' },
    });
    return loans.map((loan) => this.toResponse(loan));
  }

  async findOne(id) {
    return this.toResponse(await this.findEntity(id));
  }

  async create(data, userId) {
    await this.ensureBookExists(data.book_id);
    this.ensureDateOrder(data.tanggal_pinjam, data.tanggal_kembali);

    const loan = await this.loansRepository.save(
      this.loansRepository.create({
        book_id: Number(data.book_id),
        user_id: Number(userId),
        tanggal_pinjam: String(data.tanggal_pinjam).slice(0, 10),
        tanggal_kembali: String(data.tanggal_kembali).slice(0, 10),
        status: data.status ?? 'Dipinjam',
      }),
    );
    return this.findOne(loan.id);
  }

  async update(id, data, userId) {
    const loan = await this.findOwnedLoan(id, userId);

    if (data.book_id !== undefined) {
      await this.ensureBookExists(data.book_id);
      loan.book_id = Number(data.book_id);
    }

    const effectivePinjam = data.tanggal_pinjam ?? loan.tanggal_pinjam;
    const effectiveKembali = data.tanggal_kembali ?? loan.tanggal_kembali;
    this.ensureDateOrder(effectivePinjam, effectiveKembali);

    if (data.tanggal_pinjam !== undefined) {
      loan.tanggal_pinjam = String(data.tanggal_pinjam).slice(0, 10);
    }
    if (data.tanggal_kembali !== undefined) {
      loan.tanggal_kembali = String(data.tanggal_kembali).slice(0, 10);
    }
    if (data.status !== undefined) {
      loan.status = data.status;
    }

    await this.loansRepository.save(loan);
    return this.findOne(loan.id);
  }

  async remove(id, userId) {
    const loan = await this.findOwnedLoan(id, userId);
    await this.loansRepository.remove(loan);
    return { message: 'Peminjaman berhasil dihapus' };
  }
}
