import { z } from "zod";

const dayString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date");

/** Free-form asset link (Drive, Dropbox, YouTube, ...). */
const linkField = z
  .string()
  .trim()
  .max(2000, "Link is too long")
  .optional()
  .or(z.literal(""));

/**
 * Shared by the create and edit dialogs. No `platforms` here: where a post
 * goes is decided in the day modal's "Posted to" section, after the assets
 * are ready.
 */
export const postFormBase = {
  date: dayString,
  title: z.string().trim().max(200, "Title is too long").optional(),
  imageLink: linkField,
  videoLink: linkField,
  contentLink: linkField,
  note: z.string().trim().max(2000, "Note is too long").optional(),
};

export const createPostFormSchema = z.object(postFormBase);

export const updatePostFormSchema = z.object(postFormBase);

export type PostFormValues = z.infer<typeof createPostFormSchema>;

export const specialDayFormSchema = z.object({
  date: dayString,
  name: z.string().trim().min(1, "Name is required").max(100, "Name is too long"),
});

export type SpecialDayFormValues = z.infer<typeof specialDayFormSchema>;
