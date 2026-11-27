import React from "react";
import Navbar from "./Navbar";
import SideMenu from "./SideMenu";

const DashboardLayout = ({ children, activeMenu }) => {
  return (
    <div className="">
      <div className="print:hidden">
        <Navbar activeMenu={activeMenu} />
      </div>

      <div className="flex">
        <div className="max-[1080px]:hidden print:hidden">
          <SideMenu activeMenu={activeMenu} />
        </div>

        <div className="grow mx-5">{children}</div>
      </div>
    </div>
  );
};

export default DashboardLayout;
