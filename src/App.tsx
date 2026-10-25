import { SoundProvider } from "./audio/SoundProvider";
import { CartProvider } from "./cart/CartProvider";
import { About } from "./components/About";
import { CartDrawer } from "./components/cart/CartDrawer";
import { CartToast } from "./components/cart/CartToast";
import { MobileCartBar } from "./components/cart/MobileCartBar";
import { Footer } from "./components/Footer";
import { Marquee } from "./components/Marquee";
import { MenuSection } from "./components/menu/MenuSection";
import { Nav } from "./components/Nav";
import { ScrollFilm } from "./components/ScrollFilm";
import { Visit } from "./components/Visit";
import { SmoothScroll } from "./smooth/SmoothScroll";

export default function App() {
  return (
    <SoundProvider>
      <CartProvider>
        <SmoothScroll>
          <Nav />
          <main id="top">
            <ScrollFilm />
            <Marquee />
            <MenuSection />
            <About />
            <Visit />
          </main>
          <Footer />
          <CartDrawer />
          <CartToast />
          <MobileCartBar />
        </SmoothScroll>
      </CartProvider>
    </SoundProvider>
  );
}
