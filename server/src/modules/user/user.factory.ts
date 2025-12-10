import { UserRepository } from './user.repository';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { VerificationService } from './verification.service';

export const makeUserController = () => {
  const repository = new UserRepository();
  const verificationService = new VerificationService();
  const service = new UserService(repository, verificationService);
  return new UserController(service);
};