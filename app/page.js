import Nav from "../components/Nav";
import Hero from "../components/Hero";
import Intro from "../components/Intro";
import Rooms from "../components/Rooms";
import Amenities from "../components/Amenities";
import DiningTeaser from "../components/DiningTeaser";
import Gallery from "../components/Gallery";
import Contact from "../components/Contact";
import Footer from "../components/Footer";

export default function Home() {
  return (
    <>
      <Nav />
      <Hero />
      <Intro />
      <Rooms />
      <Amenities />
      <DiningTeaser />
      <Gallery />
      <Contact />
      <Footer />
    </>
  );
}
