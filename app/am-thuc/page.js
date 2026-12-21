import Nav from "../../components/Nav";
import DiningHero from "../../components/dining/DiningHero";
import Outlets from "../../components/dining/Outlets";
import PotBuilder from "../../components/dining/PotBuilder";
import MenuTabs from "../../components/dining/MenuTabs";
import Notes from "../../components/dining/Notes";
import Reservation from "../../components/dining/Reservation";
import Footer from "../../components/Footer";

export const metadata = {
  title: "Ẩm thực · BBQ & Lẩu Tứ Xuyên — Diamond House",
  description:
    "BBQ nướng tại bàn và lẩu Tứ Xuyên trong khuôn viên Diamond House Resort, Mũi Né. Xem thực đơn và đặt bàn.",
};

export default function DiningPage() {
  return (
    <>
      <Nav />
      <DiningHero />
      <Outlets />
      <PotBuilder />
      <MenuTabs />
      <Notes />
      <Reservation />
      <Footer />
    </>
  );
}
