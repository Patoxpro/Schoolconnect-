export type Role = "admin" | "teacher" | "staff" | "student" | "parent";
export type PolicyAction = "message" | "call";

export function messagingPolicy(input: {
  senderRole: Role;
  recipientRole: Role;
  sameClass?: boolean;
  linked?: boolean;
}): { allowed: boolean } {
  const { senderRole, recipientRole, sameClass = false, linked = false } = input;
  if (senderRole === "admin") return { allowed: true };
  if (senderRole === "teacher" || senderRole === "staff") return { allowed: true };
  if (senderRole === "student") {
    return { allowed: recipientRole === "teacher" || (recipientRole === "student" && sameClass) };
  }
  if (senderRole === "parent") {
    return { allowed: (recipientRole === "teacher" && linked) || recipientRole === "staff" };
  }
  return { allowed: false };
}
