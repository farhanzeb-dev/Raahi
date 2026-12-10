// Protects User-only pages by checking UserContext before rendering children.
import { useUser } from "../context/UserContext";
import ProtectedGate from "./ProtectedGate";

const UserProtectedWrapper = ({ children }) => {
  const { user, token, isLoading } = useUser();

  return (
    <ProtectedGate
      account={user}
      token={token}
      isLoading={isLoading}
      redirectTo="/user/signin"
    >
      {children}
    </ProtectedGate>
  );
};

export default UserProtectedWrapper;
