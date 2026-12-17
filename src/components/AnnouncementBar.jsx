import { useSite } from "../context/SiteContext";

export default function AnnouncementBar() {
  const { settings } = useSite();
  if (!settings.announcement) return null;
  return <div className="announce">{settings.announcement}</div>;
}
