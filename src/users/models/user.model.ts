import { UserData } from './user.interface';

export class User {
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

  constructor(data: UserData) {
    this.id = data.id;
    this.username = data.username;
    this.email = data.email;
    this.phone = data.phone;
    this.password = data.password;
    this.role = data.role;
    this.status = data.status;
    this.avatar = data.avatar;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }

  toJSON() {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...userWithoutPassword } = this;
    return userWithoutPassword;
  }
}
