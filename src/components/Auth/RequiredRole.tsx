import { useAuth } from "../../context/AuthContext";
import NotFoundPage from "../../Pages/NotFoundPage";
import type { ReactNode} from "react";

type requiredRoleProps = {

    allowedRoles: string[];
    children: ReactNode;
}

export function RequiredRole({allowedRoles, children}:requiredRoleProps) {
  const {user} = useAuth();

//   console.log(user);

  if (user === null) {
    // Show nothing or loading spinner until auth loads
    return null;
  }

  

  const hasRole =
    user &&
    user.roles &&
    allowedRoles.some(role => user.roles.includes(role));

  if (!hasRole) {
    return <NotFoundPage />;
  }

  return <>{children}</>;
}

export default RequiredRole