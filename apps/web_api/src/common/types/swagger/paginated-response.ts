import { ApiProperty } from '@nestjs/swagger';
import { IPaginatedData } from '../paginated-data';
import { IPagination } from '../pagination';
import { Type } from '@nestjs/common';

class PaginatedResponsePagination implements IPagination {
  @ApiProperty()
  page: number;

  @ApiProperty()
  pageSize: number;

  @ApiProperty()
  total: number;
}
class PaginatedResponse<T> implements IPaginatedData<T> {
  @ApiProperty()
  data: T[];

  @ApiProperty()
  pagination: PaginatedResponsePagination;
}

export function createPaginatedResponseDto<T>(
  ItemDto: Type<T>,
): Type<PaginatedResponse<T>> {
  const className = `PaginatedResponse_${ItemDto.name}`;

  class PaginatedResponseDto implements PaginatedResponse<T> {
    @ApiProperty({ type: () => ItemDto })
    data: T[];

    @ApiProperty({ type: () => PaginatedResponsePagination })
    pagination: PaginatedResponsePagination;
  }

  Object.defineProperty(PaginatedResponseDto, 'name', { value: className });

  return PaginatedResponseDto;
}
