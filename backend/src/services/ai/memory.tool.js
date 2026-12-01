import { getContextByUserId, upsertContext } from "../../DAO/context.dao.js";
import * as z from "zod";
import { tool } from "langchain";

export const getUserContext = tool(
  async (_state, config) => {
    const { userId } = config.configurable;
    const context = await getContextByUserId(userId);
    return context.context;
  },
  {
    name: "getUserContext",
    description: "use this to get the current user context.",
    schema: z.object({}),
  },
);

export const setUserContext = tool(
  async ({ context }, config) => {
    const { userId } = config.configurable;

    const updatedContext = await upsertContext(context, userId);
    return updatedContext.context;
  },
  {
    name: "setUserContext",
    description: `use this to set the current user context
    use this tool:
    - When youu know something new about the user that will last long for days/weeks/months/years.
    - When you want to persist user-specific information across sessions.`,
    schema: z.object({
      context: z.string(),
    }),
  },
);
