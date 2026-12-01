import ContextModel from "../models/context.model.js";

export async function upsertContext(context, userId) {
  return ContextModel.findOneAndUpdate(
    {
      user: userId,
    },
    { context },
    { upsert: true, new: true },
  );
}

export async function getContextByUserId(userId) {
  return ContextModel.findOne({ user: userId });
}
