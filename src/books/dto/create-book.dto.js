import { Transform } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Max, MaxLength, Min } from 'class-validator';

const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);
const toInt = ({ value }) => {
  if (value === '' || value === null || value === undefined) return undefined;
  const num = Number(value);
  return Number.isNaN(num) ? value : num;
};

export class CreateBookDto {
  @Transform(trim)
  @IsString({ message: 'Judul buku harus berupa teks.' })
  @IsNotEmpty({ message: 'Judul buku wajib diisi.' })
  @MaxLength(255, { message: 'Judul buku maksimal 255 karakter.' })
  judul;

  @Transform(trim)
  @IsString({ message: 'Nama penulis harus berupa teks.' })
  @IsNotEmpty({ message: 'Nama penulis wajib diisi.' })
  @MaxLength(255, { message: 'Nama penulis maksimal 255 karakter.' })
  penulis;

  @Transform(trim)
  @IsString({ message: 'Nama penerbit harus berupa teks.' })
  @IsNotEmpty({ message: 'Nama penerbit wajib diisi.' })
  @MaxLength(255, { message: 'Nama penerbit maksimal 255 karakter.' })
  penerbit;

  @Transform(toInt)
  @IsInt({ message: 'Tahun terbit harus berupa angka.' })
  @Min(1900, { message: 'Tahun terbit minimal tahun 1900.' })
  @Max(new Date().getFullYear(), {
    message: 'Tahun terbit tidak boleh melebihi tahun ini.',
  })
  tahun_terbit;

  @Transform(toInt)
  @IsInt({ message: 'Jumlah stok harus berupa angka.' })
  @Min(0, { message: 'Stok tidak boleh kurang dari 0.' })
  stok;
}
