import type { CollectionConfig } from "payload";
import { fieldAdminAccess } from "@/lib/access";
import { isAdmin, isProfessor } from "@/lib/user";

export const imprecisionKindOptions = [
  { label: "Evaluación de similitud", value: "evaluation" },
  { label: "Transcripción automática", value: "transcription" },
];

export const ImprecisionReports: CollectionConfig = {
  slug: "imprecision-reports",
  admin: {
    defaultColumns: ["room", "submission", "kind", "author", "createdAt"],
  },
  access: {
    create: ({ req }) => req.user !== null,
    read: ({ req }) =>
      req.user !== null && (isAdmin(req.user) || isProfessor(req.user)),
    update: fieldAdminAccess,
    delete: fieldAdminAccess,
  },
  fields: [
    {
      name: "room",
      type: "relationship",
      relationTo: "game-rooms",
      required: true,
      index: true,
    },
    {
      name: "submission",
      type: "relationship",
      relationTo: "submissions",
      required: true,
      index: true,
    },
    {
      name: "kind",
      type: "select",
      required: true,
      options: imprecisionKindOptions,
    },
    {
      name: "author",
      type: "relationship",
      relationTo: "users",
      required: true,
      index: true,
    },
    {
      name: "explanation",
      type: "textarea",
    },
  ],
  timestamps: true,
};
