// Protects Rider-only pages by checking RiderContext before rendering children.
import { useRider } from "../context/RiderContext";
import ProtectedGate from "./ProtectedGate";

const RiderProtectedWrapper = ({ children }) => {
  const { rider, token, isLoading } = useRider();

  return (
    <ProtectedGate
      account={rider}
      token={token}
      isLoading={isLoading}
      redirectTo="/rider/signin"
    >
      {children}
    </ProtectedGate>
  );
};

export default RiderProtectedWrapper;
