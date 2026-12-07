import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Browse from "./pages/Browse";
import Layout from "./Layout";
import Motorcycle from "./pages/Motocycle";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Sell from "./pages/Sell";
import MyListings from "./pages/MyListings";
import Subscribe from "./pages/Subscribe";
import ComingSoon from "./pages/ComingSoon";
import AskAi from "./pages/AskAi";
import TradeInValue from "./pages/TradeInValue";
import SellingTips from "./pages/SellingTips";
import ContactUs from "./pages/ContactUs";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import AboutUs from "./pages/AboutUs";
import TermsOfService from "./pages/TermsOfService";
import BlogIndex from "./pages/BlogIndex";
import BlogArticle from "./pages/BlogArticle";

function App() {
  return (
    <Router>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="Browse" element={<Browse />} />
          <Route path="/Motorcycle/:type/:id" element={<Motorcycle />} />
          <Route path="/Motorcycle" element={<Motorcycle />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/Sell" element={<Sell />} />
          <Route path="/my-listings" element={<MyListings />} />
          <Route path="/subscribe" element={<Subscribe />} />
          <Route path="/coming-soon" element={<ComingSoon />} />
          <Route path="/ask-ai" element={<AskAi />} />
          <Route path="/trade-in" element={<TradeInValue />} />
          <Route path="/selling-tips" element={<SellingTips />} />
          <Route path="/contact-us" element={<ContactUs />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/about-us" element={<AboutUs />} />
          <Route path="/terms-of-service" element={<TermsOfService />} />
          <Route path="/blog" element={<BlogIndex />} />
          <Route path="/blog/:slug" element={<BlogArticle />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
