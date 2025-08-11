export class QueryUserDto {
  page?: number = 1;
  limit?: number = 10;
  total?: number;
  role?: string;
  status?: string;
  search?: string;
}
