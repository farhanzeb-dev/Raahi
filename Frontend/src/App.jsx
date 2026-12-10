// Main router: maps each URL path to its page component.
import { Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import UserSignup from "./pages/UserSignup";
import UserSignin from "./pages/UserSignin";
import UserHome from "./pages/UserHome";
import RiderSignup from "./pages/RiderSignup";
import RiderSignin from "./pages/RiderSignin";
import RiderHome from "./pages/RiderHome";
import UserProtectedWrapper from "./components/UserProtectedWrapper";
import RiderProtectedWrapper from "./components/RiderProtectedWrapper";

const App = () => {
  return (
    <Routes>
      {/* Public welcome screen */}
      <Route path="/" element={<Home />} />

      {/* User (passenger) auth and protected dashboard */}
      <Route path="/user/signup" element={<UserSignup />} />
      <Route path="/user/signin" element={<UserSignin />} />
      <Route
        path="/user/home"
        element={
          <UserProtectedWrapper>
            <UserHome />
          </UserProtectedWrapper>
        }
      />

      {/* Rider (driver) auth and protected dashboard */}
      <Route path="/rider/signup" element={<RiderSignup />} />
      <Route path="/rider/signin" element={<RiderSignin />} />
      <Route
        path="/rider/home"
        element={
          <RiderProtectedWrapper>
            <RiderHome />
          </RiderProtectedWrapper>
        }
      />
    </Routes>
  );
};

export default App;
