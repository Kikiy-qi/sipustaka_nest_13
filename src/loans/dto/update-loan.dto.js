import { Transform } from 'class-transformer';
import { IsDateString, IsIn, IsInt, IsOptional } from 'class-validator';

const toInt = ({ value }) => {
  if (value === '' || value === null || value === undefined) return undefined;
  const num = Number(value);
  return Number.isNaN(num) ? value : num;
};

export class UpdateLoanDto {
  @IsOptional()
  @Transform(toInt)
  @IsInt({ message: 'ID buku harus berupa angka.' })
  book_id;

  @IsOptional()
  @IsDateString({}, { message: 'Format tanggal pinjam tidak valid.' })
  tanggal_pinjam;

  @IsOptional()
  @IsDateString({}, { message: 'Format tanggal kembali tidak valid.' })
  tanggal_kembali;

  @IsOptional()
  @IsIn(['Dipinjam', 'Dikembalikan'], {
    message: 'Status harus bernilai Dipinjam atau Dikembalikan.',
  })
  status;
}
