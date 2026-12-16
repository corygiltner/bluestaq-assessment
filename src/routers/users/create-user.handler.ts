import type { User } from "../../models/user.js";
import type { CreateUserRequest } from "../../resources/create-user-request.js";
import type { UserResource } from "../../resources/user.js";
import { registerUser } from "../../services/users/register-user.js";
import { toUserResource } from "./to-user-resource.js";

export async function createUser(
  caller: User,
  request: CreateUserRequest,
): Promise<UserResource> {
  return toUserResource(await registerUser(caller, request));
}
