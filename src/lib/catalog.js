import {
  CalendarDays,
  ChartColumn,
  Code2,
  Puzzle,
  Database,
  FileText,
  FolderGit2,
  LayoutDashboard,
  ListChecks,
  MessageSquare,
  UserRound,
} from "lucide-react";
const NAV = [
  ["dashboard", "Overview", LayoutDashboard],
  ["profile", "My profile", UserRound],
  ["assessments", "Assessments", ListChecks],
  ["skills", "Skill analysis", ChartColumn],
  ["projects", "My projects", FolderGit2],
  ["interviews", "Interview practice", MessageSquare],
  ["plan", "Learning plan", CalendarDays],
];
const ICONS = {
  python: Code2,
  sql: Database,
  git: FolderGit2,
  problem_solving: Puzzle,
  javascript: Code2,
  react: Code2,
  statistics: ChartColumn,
  html_css: FileText,
};

export { NAV, ICONS };
