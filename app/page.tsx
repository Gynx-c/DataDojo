import { HomeRouter } from "@/components/home-router";
import AppHome from "@/components/app-home";

export default function HomePage() {
  return <HomeRouter guestHome={<AppHome />} />;
}
