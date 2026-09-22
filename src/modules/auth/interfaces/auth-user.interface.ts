import { Role } from '../../user/enum/role.enum';

export interface AuthUser {
  id: string;
  email: string;
  role: Role;
}
