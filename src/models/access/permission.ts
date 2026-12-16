// What a scope allows. Admin allows everything, sharing included, and delete
// also covers moving an item.
export type Permission =
  "admin" | "comment" | "create" | "delete" | "read" | "update";
