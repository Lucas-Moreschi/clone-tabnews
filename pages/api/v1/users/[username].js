import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import user from "models/user.js";

const router = createRouter();

export default router.handler(controller.errorHandlers);

router.get(getHandler);

async function getHandler(request, response) {
  const { username } = request.query;
  const userData = await user.getByUsername(username);

  if (!userData) {
    return response.status(404).json({ message: "Usuário não encontrado." });
  }

  return response.status(200).json(userData);
}
