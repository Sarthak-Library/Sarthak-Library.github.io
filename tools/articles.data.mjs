// All exam-tips articles, in the order they appear on the blog index.
import { partA } from "./data/part-a.mjs";
import { partB } from "./data/part-b.mjs";
import { partC } from "./data/part-c.mjs";

export const articles = [...partA, ...partB, ...partC];

export const filters = [
  "All",
  "UPSC & State PCS",
  "SSC",
  "Banking (IBPS / SBI)",
  "Railways (RRB)",
  "Teaching (CTET / UPTET)",
  "Defence & Police",
  "Study habits",
];
