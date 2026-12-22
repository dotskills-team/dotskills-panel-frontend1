export const roleKeys = {
  all: ["roles"] as const,

  lists: () => [...roleKeys.all, "list"] as const,

  list: () => [...roleKeys.lists()] as const,

  catalog: () => [...roleKeys.all, "catalog"] as const,

  options: () => [...roleKeys.all, "options"] as const,
};
