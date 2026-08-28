import pb from "./pocketbase";
import type { Player } from "./types";

/** Resolve a player's display photo: uploaded avatar file, else seeded photo URL. */
export function getPhoto(player: Partial<Player> | null | undefined): string {
  if (!player) return "";
  if (player.avatar) {
    return pb.files.getURL(player as never, player.avatar);
  }
  return player.photo || "";
}
