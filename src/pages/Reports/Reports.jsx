

// export default function Reports() {
//   return <h1>Reports Page</h1>;

  
// }
import { Outlet } from "react-router-dom";

const Reports = () => {
  return (
    <>
      {/* Reports page ka content */}
      <h1>Reports</h1>

      <Outlet />
    </>
  );
};

export default Reports;