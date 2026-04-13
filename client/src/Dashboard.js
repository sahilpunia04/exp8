import axios from "axios";
import { useEffect } from "react";

function Dashboard() {
  useEffect(() => {
    axios.get("/api/dashboard", {
      headers: { Authorization: localStorage.getItem("token") }
    }).then(res => console.log(res.data));
  }, []);

  return <h1>User Dashboard</h1>;
}

export default Dashboard;