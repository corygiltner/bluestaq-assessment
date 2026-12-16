import type { User } from "../../models/user/user.js";
import type { CreateUserRequest } from "../../resources/user/create-user-request.js";
import type { UserResource } from "../../resources/user/user.js";
import { registerUser } from "../../services/users/register-user.js";
import { toUserResource } from "./to-user-resource.js";

export async function createUser(
  caller: User,
  request: CreateUserRequest,
): Promise<UserResource> {
  return toUserResource(await registerUser(caller, request));
}
