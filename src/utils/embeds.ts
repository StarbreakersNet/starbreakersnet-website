export function getDiscordWidgetUrl(serverId: string) {
  return `https://discordapp.com/widget?id=${encodeURIComponent(serverId)}&theme=dark`;
}

export function getPlaylistUrl(playlistId: string) {
  return `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(playlistId)}`;
}
