import axios from "axios";
import { useEffect } from "react";

function Admin() {
  useEffect(() => {
    axios.get("/api/admin", {
      headers: { Authorization: localStorage.getItem("token") }
    }).catch(() => alert("Not authorized"));
  }, []);

  return <h1>Admin Panel</h1>;
}

export default Admin;