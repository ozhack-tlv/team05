import { redirect } from "next/navigation";

// The manual checklist roadmap was replaced by the game-like journey ("המסע שלי").
// Old links and bookmarks land there.
export default function RoadmapPage() {
  redirect("/quest");
}
