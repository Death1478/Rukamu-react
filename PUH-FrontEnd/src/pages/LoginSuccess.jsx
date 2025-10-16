import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const LoginSuccess = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const state = params.get("state");
    const API_BASE_URL = import.meta.env.VITE_APP_API_BASE_URL;

    if (state) {
      fetch(`${API_BASE_URL}/api/state`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ state }),
      })
        .then((res) => res.json())
        .then((res) => {
          if (res.status === 'success' && res.data?.token) {
            localStorage.setItem("auth_token", res.data.token);

            const user = res.data || {};

            // simpan data user
            const userData = {
              email: user.email || "",
              role: user.role || "user",
              username: user.username || "",
              setPassword: user.set_password?.toString() || "0",
            };
            localStorage.setItem("user_data", JSON.stringify(userData));

            if (userData.setPassword === "0") {
              navigate("/set-password");
            } else {
              navigate("/dashboard");
            }
          } else {
            navigate("/logout", { replace: true });
          }
        })
        .catch(() => {
          navigate("/logout", { replace: true });
        });
    } else {
      navigate("/logout", { replace: true });
    }
  }, [navigate]);

  return <div>Loading...</div>;
};

export default LoginSuccess;
