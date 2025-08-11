export interface UserData {
  id: string;
  username: string;
  email: string;
  phone: string;
  password: string;
  role: string;
  status: string;
  avatar?: string;
  created_at: Date;
  updated_at: Date;
}
